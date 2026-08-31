import {render, screen} from '@testing-library/react-native';
import React from 'react';

import {RemoteImage} from '../src/components/RemoteImage';

test('resolves a relative Payload media path against the CMS origin', async () => {
  await render(
    <RemoteImage media={{id: 'media', alt: 'House salsa', url: '/api/media/file/salsa.webp'}} />,
  );

  const image = screen.getByLabelText('House salsa');
  expect(image.props.source).toEqual({
    uri: 'https://payload-cms-poc-seven.vercel.app/api/media/file/salsa.webp',
  });
  expect(image.props.accessible).toBe(true);
});

test('keeps an absolute CDN URL unchanged', async () => {
  await render(
    <RemoteImage
      media={{id: 'cdn', alt: 'Comal', url: 'https://d2y8b8r86vndtb.cloudfront.net/image-hero1-6.webp'}}
    />,
  );

  expect(screen.getByLabelText('Comal').props.source.uri).toBe(
    'https://d2y8b8r86vndtb.cloudfront.net/image-hero1-6.webp',
  );
});

test('renders a placeholder when the CMS omits a media URL', async () => {
  await render(<RemoteImage media={{id: 'empty', alt: 'Missing plate'}} />);
  expect(screen.getByTestId('image-placeholder')).toBeOnTheScreen();
  expect(screen.queryByLabelText('Missing plate')).not.toBeOnTheScreen();
});
