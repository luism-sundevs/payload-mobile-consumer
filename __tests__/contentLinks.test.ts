import {Linking} from 'react-native';

import {hrefForCMSLink, openContentLink} from '../src/components/blocks/contentLinks';

test('internal CMS paths navigate in-app and never open a browser', async () => {
  const onNavigate = jest.fn();
  const openURL = jest.spyOn(Linking, 'openURL');

  await openContentLink('/legal/privacy_policy', onNavigate);

  expect(onNavigate).toHaveBeenCalledWith('/legal/privacy_policy');
  expect(openURL).not.toHaveBeenCalled();
});

test('unsupported schemes are ignored instead of crashing', async () => {
  const warning = jest.spyOn(console, 'warn').mockImplementation(() => undefined);
  const onNavigate = jest.fn();

  await openContentLink('javascript:alert(1)', onNavigate);
  await openContentLink('   ', onNavigate);

  expect(onNavigate).not.toHaveBeenCalled();
  warning.mockRestore();
});

test('resolves a page reference to a native path without using a document id', () => {
  expect(
    hrefForCMSLink({
      label: 'Menu',
      type: 'reference',
      reference: {relationTo: 'pages', value: {slug: 'menu'}},
    }),
  ).toBe('/menu');
  expect(
    hrefForCMSLink({
      label: 'Home',
      type: 'reference',
      reference: {relationTo: 'pages', value: {slug: 'home'}},
    }),
  ).toBe('/');
});
