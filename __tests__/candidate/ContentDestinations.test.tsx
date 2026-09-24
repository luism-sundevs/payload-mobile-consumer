/**
 * Part 3.3 - user interaction and CMS-driven navigation.
 *
 * Every destination in this application is authored in the CMS and arrives as a
 * string. Nothing in the authoring flow checks that the string leads anywhere,
 * and the API-layer suite in the automation repository has already found one
 * published destination that resolves nowhere on the web.
 *
 * `openContentLink` is where that string becomes either an in-app navigation,
 * an operating-system hand-off, or nothing at all. It has no baseline coverage.
 * Assertions here are on observable outcomes - did we navigate, did we ask the
 * OS to open something - never on internal state.
 */

import {fireEvent, render, screen} from '@testing-library/react-native';
import React from 'react';
import {Linking} from 'react-native';

import {ContentAlerts} from '../../src/components/ContentAlerts';
import {hrefForCMSLink, openContentLink} from '../../src/components/blocks/contentLinks';
import type {CMSLink, ContentAlert} from '../../src/types/content';

const alert = (overrides: Partial<ContentAlert> = {}): ContentAlert => ({
  actions: [],
  dismissible: true,
  frequency: {type: 'always'},
  id: 'alert-1',
  message: 'Kitchen closes at 22:30 today.',
  pageSlugs: [],
  placement: 'topBar',
  priority: 100,
  revision: 'r1',
  title: 'Closing notice',
  trigger: {type: 'load'},
  ...overrides,
});

const renderAlerts = (alerts: ContentAlert[], onNavigate: (path: string) => void) =>
  render(
    <ContentAlerts
      alerts={alerts}
      isFocused
      onNavigate={onNavigate}
      pageLoaded
      scrollPercent={0}
      slug="home"
    />,
  );

describe('openContentLink', () => {
  it('routes an in-app path through the navigator', async () => {
    const navigate = jest.fn();
    const openURL = jest.spyOn(Linking, 'openURL').mockResolvedValue(undefined);

    await openContentLink('/menu', navigate);

    expect(navigate).toHaveBeenCalledWith('/menu');
    // An internal path must never be handed to the operating system: that
    // would bounce the user out of the application and into a browser.
    expect(openURL).not.toHaveBeenCalled();
  });

  it('hands a supported external scheme to the operating system', async () => {
    const navigate = jest.fn();
    jest.spyOn(Linking, 'canOpenURL').mockResolvedValue(true);
    const openURL = jest.spyOn(Linking, 'openURL').mockResolvedValue(undefined);

    await openContentLink('https://example.com/booking', navigate);

    expect(openURL).toHaveBeenCalledWith('https://example.com/booking');
    expect(navigate).not.toHaveBeenCalled();
  });

  it.each(['mailto:hola@casamaiz.mx', 'tel:+525555555555'])(
    'hands %s to the operating system',
    async target => {
      const navigate = jest.fn();
      jest.spyOn(Linking, 'canOpenURL').mockResolvedValue(true);
      const openURL = jest.spyOn(Linking, 'openURL').mockResolvedValue(undefined);

      await openContentLink(target, navigate);

      expect(openURL).toHaveBeenCalledWith(target);
      expect(navigate).not.toHaveBeenCalled();
    },
  );

  it.each([
    ['an empty destination', ''],
    ['a whitespace-only destination', '   '],
    ['a missing destination', undefined],
    // This string is the test input, not a link: the whole point of the case is
    // proving it never reaches Linking.openURL.
    // eslint-disable-next-line no-script-url
    ['an unsupported scheme', 'javascript:alert(1)'],
    ['a bare filename', 'reservations.html'],
  ])('refuses to act on %s', async (_label, target) => {
    // A malformed destination must do nothing at all. Guessing - prefixing a
    // slash, assuming https - would send the user somewhere the editor never
    // asked for, which is worse than a control that does not respond.
    const navigate = jest.fn();
    jest.spyOn(Linking, 'canOpenURL').mockResolvedValue(true);
    const openURL = jest.spyOn(Linking, 'openURL').mockResolvedValue(undefined);
    const warn = jest.spyOn(console, 'warn').mockImplementation(() => undefined);

    await openContentLink(target as string | undefined, navigate);

    expect(navigate).not.toHaveBeenCalled();
    expect(openURL).not.toHaveBeenCalled();
    warn.mockRestore();
  });

  it('stays silent when no installed application can handle the destination', async () => {
    const navigate = jest.fn();
    jest.spyOn(Linking, 'canOpenURL').mockResolvedValue(false);
    const openURL = jest.spyOn(Linking, 'openURL').mockResolvedValue(undefined);
    const warn = jest.spyOn(console, 'warn').mockImplementation(() => undefined);

    await openContentLink('tel:+525555555555', navigate);

    expect(openURL).not.toHaveBeenCalled();
    warn.mockRestore();
  });

  it('does not propagate an operating-system failure to the render tree', async () => {
    // A rejected openURL must not surface as an unhandled rejection: the user
    // tapped a button, and the worst acceptable outcome is that nothing opens.
    const navigate = jest.fn();
    jest.spyOn(Linking, 'canOpenURL').mockResolvedValue(true);
    jest.spyOn(Linking, 'openURL').mockRejectedValue(new Error('no handler'));
    const warn = jest.spyOn(console, 'warn').mockImplementation(() => undefined);

    await expect(openContentLink('https://example.com', navigate)).resolves.toBeUndefined();
    warn.mockRestore();
  });
});

describe('hrefForCMSLink', () => {
  const link = (overrides: Partial<CMSLink>): CMSLink => ({label: 'Open', ...overrides});

  it('resolves the home page reference to the root path', () => {
    // Home is mounted at "/" in the navigator, so a reference to the page
    // whose slug is "home" must not resolve to "/home" - that path is not
    // registered and would fall through to the external handler.
    expect(
      hrefForCMSLink(
        link({type: 'reference', reference: {relationTo: 'pages', value: {slug: 'home'}}}),
      ),
    ).toBe('/');
  });

  it('resolves other page references to their slug', () => {
    expect(
      hrefForCMSLink(
        link({type: 'reference', reference: {relationTo: 'pages', value: {slug: 'menu'}}}),
      ),
    ).toBe('/menu');
  });

  it('resolves post references under the posts path', () => {
    expect(
      hrefForCMSLink(
        link({type: 'reference', reference: {relationTo: 'posts', value: {slug: 'maiz-azul'}}}),
      ),
    ).toBe('/posts/maiz-azul');
  });

  it('returns nothing for a reference the CMS left incomplete', () => {
    // An unresolved relationship arrives as an id string rather than a
    // document, and a document can be published without a slug. Both are
    // routine in a CMS and neither may produce a broken path.
    expect(
      hrefForCMSLink(link({type: 'reference', reference: {relationTo: 'pages', value: 'id-only'}})),
    ).toBeUndefined();
    expect(
      hrefForCMSLink(link({type: 'reference', reference: {relationTo: 'pages', value: {slug: null}}})),
    ).toBeUndefined();
    expect(hrefForCMSLink(undefined)).toBeUndefined();
  });

  it('uses a custom url when the link is not a reference', () => {
    expect(hrefForCMSLink(link({type: 'custom', url: 'https://example.com'}))).toBe(
      'https://example.com',
    );
    expect(hrefForCMSLink(link({type: 'custom', url: null}))).toBeUndefined();
  });
});

describe('acting on a CMS alert', () => {
  it('navigates to the destination the editor attached to the action', async () => {
    const navigate = jest.fn();
    await renderAlerts(
      [alert({actions: [{href: '/legal/privacy_policy', label: 'Read the privacy notice'}]})],
      navigate,
    );

    await fireEvent.press(await screen.findByText('Read the privacy notice'));

    expect(navigate).toHaveBeenCalledWith('/legal/privacy_policy');
  });

  it('removes a dismissed notice from the screen', async () => {
    const navigate = jest.fn();
    await renderAlerts([alert({title: 'Closing notice'})], navigate);

    expect(await screen.findByTestId('content-alert-top-bar')).toBeOnTheScreen();

    await fireEvent.press(screen.getByTestId('dismiss-top-bar-alert'));

    // The user-observable outcome is that the notice is gone, not that some
    // internal set now contains a key.
    expect(screen.queryByTestId('content-alert-top-bar')).toBeNull();
  });

  it('does not offer a dismiss control for a notice the CMS marked permanent', async () => {
    const navigate = jest.fn();
    await renderAlerts([alert({dismissible: false})], navigate);

    expect(await screen.findByTestId('content-alert-top-bar')).toBeOnTheScreen();
    expect(screen.queryByTestId('dismiss-top-bar-alert')).toBeNull();
  });

  it('only presents a notice on the pages the CMS targeted', async () => {
    const navigate = jest.fn();
    // The alert targets Menu; this screen is Home.
    await renderAlerts([alert({pageSlugs: ['menu']})], navigate);

    expect(screen.queryByTestId('content-alert-top-bar')).toBeNull();
  });
});
