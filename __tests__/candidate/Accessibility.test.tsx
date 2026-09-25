/**
 * Accessibility automation on a critical CMS-driven journey.
 *
 * The journey chosen is the operational alert: it is the highest-stakes piece
 * of CMS-driven UI in the application, because it is the one that interrupts
 * the user to tell them something (a closure, a maintenance window, a required
 * update). If it is inaccessible, the people most likely to be affected are the
 * ones who cannot see it.
 *
 * Three behaviours are proven, not one:
 *   1. accessible names, roles and states on CMS-driven controls
 *   2. status announcement - the alert reaches assistive technology without a
 *      user having to find it
 *   3. touch-target semantics on the dismiss control
 *
 * WHAT THIS CAN AND CANNOT PROVE
 * These assertions read the accessibility tree React Native hands to the
 * platform: names, roles, states, live regions and hit areas are all real and
 * checkable. They do NOT prove that VoiceOver or TalkBack announces any of it
 * in a useful order, that the wording makes sense out of context, that focus
 * lands somewhere sensible after the modal closes on a real device, or that
 * anything is legible at the largest dynamic type setting. Those need a person
 * with a device. The automation narrows the gap; it does not close it.
 */

import {fireEvent, render, screen} from '@testing-library/react-native';
import React from 'react';

import {BlockRenderer} from '../../src/components/BlockRenderer';
import {ContentAlerts} from '../../src/components/ContentAlerts';
import {ScreenState} from '../../src/components/ScreenState';
import type {ContentAlert, ContentBlock} from '../../src/types/content';

const alert = (overrides: Partial<ContentAlert> = {}): ContentAlert => ({
  actions: [],
  dismissible: true,
  frequency: {type: 'always'},
  id: 'alert-1',
  message: 'The kitchen closes at 22:30 today.',
  pageSlugs: [],
  placement: 'topBar',
  priority: 100,
  revision: 'r1',
  title: 'Closing notice',
  trigger: {type: 'load'},
  ...overrides,
});

const renderAlerts = (alerts: ContentAlert[]) =>
  render(
    <ContentAlerts
      alerts={alerts}
      isFocused
      onNavigate={() => undefined}
      pageLoaded
      scrollPercent={0}
      slug="home"
    />,
  );

describe('CMS alert accessibility', () => {
  it('announces the notice as an alert carrying both title and message', async () => {
    await renderAlerts([alert()]);

    // The title alone would announce "Closing notice" and leave the user to go
    // looking for the detail. The accessible name carries both.
    const announcement = await screen.findByRole('alert');
    expect(announcement.props.accessibilityLabel).toBe(
      'Closing notice. The kitchen closes at 22:30 today.',
    );
  });

  it('places the notice in a live region so it reaches the user unprompted', async () => {
    await renderAlerts([alert()]);

    // Without a live region the announcement only arrives if the user happens
    // to navigate onto it - which defeats the purpose of an interruption.
    const bar = await screen.findByTestId('content-alert-top-bar');
    expect(bar.props.accessibilityLiveRegion).toBe('polite');
  });

  it('gives the dismiss control a name that says what it dismisses', async () => {
    await renderAlerts([alert()]);

    const dismiss = await screen.findByTestId('dismiss-top-bar-alert');

    // The visible label is a "×" glyph, which announces as "times" or as
    // nothing at all. The accessible name has to do the work, and it has to
    // name the thing being dismissed - a screen with two notices would
    // otherwise offer two identical "Dismiss" buttons.
    expect(dismiss.props.accessibilityLabel).toBe('Dismiss Closing notice');
    expect(dismiss.props.accessibilityRole).toBe('button');
  });

  it('gives the dismiss control a touch target larger than the glyph', async () => {
    await renderAlerts([alert()]);

    const dismiss = await screen.findByTestId('dismiss-top-bar-alert');

    // A bare "×" is a few points across. hitSlop is what makes it reachable
    // for anyone with a motor impairment or simply large hands.
    expect(dismiss.props.hitSlop).toBeDefined();
  });

  it('exposes a CMS action as a link rather than as undifferentiated text', async () => {
    await renderAlerts([alert({actions: [{href: '/menu', label: 'See the menu'}]})]);

    const action = await screen.findByRole('link', {name: 'See the menu'});
    expect(action).toBeOnTheScreen();
  });

  it('presents a modal notice as modal so assistive technology traps inside it', async () => {
    await renderAlerts([alert({placement: 'modal', title: 'Scheduled maintenance'})]);

    const modal = await screen.findByTestId('content-alert-modal');

    // Without accessibilityViewIsModal a screen reader can wander out of the
    // dialog into the page behind it, which is still there and still reads as
    // interactive.
    expect(modal.props.accessibilityViewIsModal).toBe(true);
    expect(modal.props.accessibilityLabel).toBe(
      'Scheduled maintenance. The kitchen closes at 22:30 today.',
    );
  });

  it('removes the notice from the accessibility tree once dismissed', async () => {
    await renderAlerts([alert()]);

    await fireEvent.press(await screen.findByTestId('dismiss-top-bar-alert'));

    // Hidden visually but left in the tree is a common regression: the user
    // keeps hearing an announcement for something that is no longer on screen.
    expect(screen.queryByRole('alert')).toBeNull();
    expect(screen.queryByTestId('content-alert-top-bar')).toBeNull();
  });
});

describe('loading and error states', () => {
  it('names the loading indicator so it is not announced as an unlabelled element', async () => {
    await render(<ScreenState />);

    expect(screen.getByLabelText('Loading content')).toBeOnTheScreen();
  });

  it('announces a failure and names the recovery control by what it does', async () => {
    await render(<ScreenState message="Could not load this page." onRetry={() => undefined} />);

    expect(screen.getByRole('alert')).toHaveTextContent('Could not load this page.');

    const retry = screen.getByTestId('retry-button');
    // "Try again" alone is ambiguous when read without the surrounding text.
    expect(retry.props.accessibilityLabel).toBe('Try loading the content again');
    expect(retry.props.accessibilityRole).toBe('button');
  });
});

describe('CMS block accessibility', () => {
  it('exposes a hero call to action as an activatable link with its published label', async () => {
    await render(
      <BlockRenderer
        block={
          {
            blockType: 'restaurantHero',
            id: 'hero-1',
            headline: 'Corn remembers',
            actions: [{label: 'Book a table', href: '/reservas'}],
          } as unknown as ContentBlock
        }
        onNavigate={() => undefined}
      />,
    );

    expect(screen.getByRole('link', {name: 'Book a table'})).toBeOnTheScreen();
    expect(screen.getByRole('header', {name: 'Corn remembers'})).toBeOnTheScreen();
  });

  it('describes CMS imagery with the alternative text an editor published', async () => {
    await render(
      <BlockRenderer
        block={
          {
            blockType: 'imageBlock',
            id: 'image-1',
            image: {id: 'm1', url: 'https://cdn.example.com/plate.webp', alt: 'A plate of tetelas'},
          } as unknown as ContentBlock
        }
        onNavigate={() => undefined}
      />,
    );

    expect(screen.getByLabelText('A plate of tetelas')).toBeOnTheScreen();
  });
});
