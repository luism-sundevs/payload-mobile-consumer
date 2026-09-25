/**
 * Part 3.4 - asynchronous, lifecycle and cache behaviour.
 *
 * `useCMSPage` is the data lifecycle behind every CMS screen, and the baseline
 * suite does not cover it at all. These tests control the asynchronous work
 * with deferred promises whose settlement order this file decides: nothing
 * sleeps, nothing polls, and every ordering is exact rather than probable.
 *
 * That matters for the defect proved below. It is a race, so at end-to-end
 * level it would surface as a rare, unreproducible flake - the class of failure
 * that teaches teams to add retries instead of fixes. Here it fails the same
 * way every single run.
 *
 * Note on the API: React Native Testing Library 14 with React 19 returns a
 * promise from `render`, so every render and rerender is awaited and queries go
 * through `screen`. The baseline specs use the same style.
 */

import {act, render, screen} from '@testing-library/react-native';
import React from 'react';
import {Text} from 'react-native';

import {contentAPI} from '../../src/api/content';
import {useCMSPage} from '../../src/context/useCMSPage';
import type {CMSPage} from '../../src/types/content';

jest.mock('../../src/api/content', () => ({
  contentAPI: {page: jest.fn(), bootstrap: jest.fn(), legal: jest.fn()},
  absoluteMediaURL: (url?: string) => url,
}));

const pageRequest = contentAPI.page as jest.MockedFunction<typeof contentAPI.page>;

type PageResult = {data: CMSPage; stale: boolean};

/** A promise whose settlement this test decides, so orderings are exact. */
const deferred = <T,>() => {
  let resolve!: (value: T) => void;
  let reject!: (reason: unknown) => void;
  const promise = new Promise<T>((resolvePromise, rejectPromise) => {
    resolve = resolvePromise;
    reject = rejectPromise;
  });
  // The rejection is always handled by the hook under test, but attaching a
  // no-op keeps Node from reporting an unhandled rejection if a test ends first.
  promise.catch(() => undefined);
  return {promise, resolve, reject};
};

const pageNamed = (slug: string): CMSPage =>
  ({id: `id-${slug}`, slug, title: `${slug} title`, layout: []}) as unknown as CMSPage;

/** Minimal harness: renders only what the hook exposes to a screen. */
const PageProbe = ({slug}: {slug: string}) => {
  const {page, error, loading, stale} = useCMSPage(slug);
  return (
    <>
      <Text testID="title">{page?.title ?? ''}</Text>
      <Text testID="error">{error ?? ''}</Text>
      <Text testID="loading">{loading ? 'loading' : 'idle'}</Text>
      <Text testID="stale">{stale ? 'stale' : 'fresh'}</Text>
    </>
  );
};

const textOf = (testID: string) => screen.getByTestId(testID).props.children as string;

/** Drains the microtask queue so a promise continuation can run. */
const flushMicrotasks = async () => {
  for (let index = 0; index < 5; index += 1) {
    await Promise.resolve();
  }
};

describe('useCMSPage lifecycle', () => {
  it('presents the page once its request resolves', async () => {
    const request = deferred<PageResult>();
    pageRequest.mockReturnValueOnce(request.promise);

    await render(<PageProbe slug="home" />);
    expect(textOf('loading')).toBe('loading');

    await act(async () => {
      request.resolve({data: pageNamed('home'), stale: false});
    });

    expect(textOf('title')).toBe('home title');
    expect(textOf('loading')).toBe('idle');
    expect(textOf('stale')).toBe('fresh');
  });

  it('marks content served from cache as stale so the screen can say so', async () => {
    const request = deferred<PageResult>();
    pageRequest.mockReturnValueOnce(request.promise);

    await render(<PageProbe slug="menu" />);

    await act(async () => {
      request.resolve({data: pageNamed('menu'), stale: true});
    });

    // The stale flag is what puts the offline banner on screen, so it is part
    // of the user-observable contract rather than an implementation detail.
    expect(textOf('title')).toBe('menu title');
    expect(textOf('stale')).toBe('stale');
  });

  it('keeps showing the current page when a superseded response arrives last', async () => {
    /**
     * The race. A user opens Home, the request is slow, they move to Menu
     * before it answers, and the Home response lands last.
     *
     * Without a request-identity guard the hook commits whatever resolves last,
     * so the user ends up reading Home content on the Menu screen with nothing
     * to indicate anything went wrong.
     */
    const slowHome = deferred<PageResult>();
    const fastMenu = deferred<PageResult>();
    pageRequest.mockImplementation(slug => (slug === 'home' ? slowHome.promise : fastMenu.promise));

    const {rerender} = await render(<PageProbe slug="home" />);

    // The user navigates before Home has answered.
    await rerender(<PageProbe slug="menu" />);

    await act(async () => {
      fastMenu.resolve({data: pageNamed('menu'), stale: false});
    });
    expect(textOf('title')).toBe('menu title');

    // The abandoned Home request finally answers.
    await act(async () => {
      slowHome.resolve({data: pageNamed('home'), stale: false});
    });

    expect(textOf('title')).toBe('menu title');
  });

  it('keeps showing the current page when a superseded request fails last', async () => {
    // The same race with the outcome inverted: the abandoned request fails. An
    // error from a screen the user already left must not replace the content
    // they are currently reading, and must not surface as their error.
    const slowHome = deferred<PageResult>();
    const fastMenu = deferred<PageResult>();
    pageRequest.mockImplementation(slug => (slug === 'home' ? slowHome.promise : fastMenu.promise));

    const {rerender} = await render(<PageProbe slug="home" />);
    await rerender(<PageProbe slug="menu" />);

    await act(async () => {
      fastMenu.resolve({data: pageNamed('menu'), stale: false});
    });

    await act(async () => {
      slowHome.reject(new Error('Content request timed out. Please try again.'));
    });

    expect(textOf('title')).toBe('menu title');
    expect(textOf('error')).toBe('');
  });

  it('does not report a loading state for a page the user has left', async () => {
    // `loading` gates the full-screen spinner. If a superseded request is still
    // allowed to flip it, the user watches a spinner over content that is
    // already there.
    const slowHome = deferred<PageResult>();
    const fastMenu = deferred<PageResult>();
    pageRequest.mockImplementation(slug => (slug === 'home' ? slowHome.promise : fastMenu.promise));

    const {rerender} = await render(<PageProbe slug="home" />);
    await rerender(<PageProbe slug="menu" />);

    await act(async () => {
      fastMenu.resolve({data: pageNamed('menu'), stale: false});
    });
    expect(textOf('loading')).toBe('idle');

    await act(async () => {
      slowHome.resolve({data: pageNamed('home'), stale: false});
    });

    expect(textOf('loading')).toBe('idle');
  });

  it('does not update state after the screen has been unmounted', async () => {
    // A resolution after teardown warns in development and leaks in aggregate.
    // It is also among the cheapest things to get wrong, which is why it is
    // worth stating explicitly.
    const request = deferred<PageResult>();
    pageRequest.mockReturnValueOnce(request.promise);

    const errors: unknown[][] = [];
    const consoleError = jest.spyOn(console, 'error').mockImplementation((...args) => {
      errors.push(args);
    });

    const {unmount} = await render(<PageProbe slug="home" />);
    unmount();

    /**
     * Deliberately not wrapped in `act()`.
     *
     * Resolving inside `act()` after an unmount corrupts the library's global
     * `screen` for the rest of the file under React Native Testing Library 14
     * with React 19 - every later `getByTestId` in the file then fails with
     * "unable to find an element", regardless of what it renders. That would
     * make this suite order-dependent, which the assessment rules out.
     *
     * `act()` is also unnecessary here: the point of the test is that *no*
     * state update should happen, so there is nothing to flush into React.
     * Draining the microtask queue is enough to let the continuation run.
     */
    request.resolve({data: pageNamed('home'), stale: false});
    await flushMicrotasks();

    expect(errors).toEqual([]);
    consoleError.mockRestore();
  });

  it('surfaces a failure with no content so the screen can offer a retry', async () => {
    const request = deferred<PageResult>();
    pageRequest.mockReturnValueOnce(request.promise);

    await render(<PageProbe slug="home" />);

    await act(async () => {
      request.reject(new Error('Content request timed out. Please try again.'));
    });

    // CMSPageScreen renders ScreenState with a retry control exactly when there
    // is an error and no page, so both halves matter.
    expect(textOf('error')).toBe('Content request timed out. Please try again.');
    expect(textOf('title')).toBe('');
    expect(textOf('loading')).toBe('idle');
  });
});
