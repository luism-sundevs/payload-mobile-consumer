/**
 * Media resolution and its failure path.
 *
 * `absoluteMediaURL` has two branches: pass an absolute URL through, and
 * prefix a Payload-relative path with the CMS base. The live CMS currently
 * emits absolute CloudFront URLs only - all 33 of them - so the relative branch
 * is production code that production data never exercises.
 *
 * That is precisely why it belongs here rather than in the API suite. A live
 * API test can only ever observe the case the server happens to produce today;
 * a unit test can enumerate both, including the day someone reconfigures
 * storage and every image in the application starts arriving as a path.
 */

import {render, screen} from '@testing-library/react-native';
import React from 'react';

import {CMS_URL} from '../../src/api/config';
import {absoluteMediaURL} from '../../src/api/content';
import {RemoteImage} from '../../src/components/RemoteImage';
import type {Media} from '../../src/types/content';

const media = (overrides: Partial<Media> = {}): Media => ({id: 'm1', ...overrides});

describe('absoluteMediaURL', () => {
  it('passes an absolute url through unchanged', () => {
    const url = 'https://d2y8b8r86vndtb.cloudfront.net/image-hero1-6.webp';

    expect(absoluteMediaURL(url)).toBe(url);
  });

  it('passes an insecure absolute url through unchanged', () => {
    // http is still absolute. Rewriting it would be a silent change of origin.
    expect(absoluteMediaURL('http://localhost:3000/media/hero.webp')).toBe(
      'http://localhost:3000/media/hero.webp',
    );
  });

  it('resolves a Payload-relative path against the configured CMS', () => {
    // The branch the live CMS never produces today. If storage is ever
    // reconfigured to serve from Payload directly, every image in the
    // application depends on this line.
    expect(absoluteMediaURL('/api/media/file/hero.webp')).toBe(`${CMS_URL}/api/media/file/hero.webp`);
  });

  it('returns nothing when there is no url to resolve', () => {
    // Undefined must stay undefined rather than becoming the CMS base URL,
    // which would request the CMS homepage as if it were an image.
    expect(absoluteMediaURL(undefined)).toBeUndefined();
    expect(absoluteMediaURL('')).toBe('');
  });
});

describe('RemoteImage', () => {
  it('renders the resolved image with the alternative text the CMS published', async () => {
    await render(
      <RemoteImage media={media({url: 'https://cdn.example.com/plate.webp', alt: 'A plate of tetelas'})} />,
    );

    const image = screen.getByLabelText('A plate of tetelas');
    expect(image).toBeOnTheScreen();
    expect(image.props.source).toEqual({uri: 'https://cdn.example.com/plate.webp'});
  });

  it('resolves a relative path before handing it to the image', async () => {
    await render(<RemoteImage media={media({url: '/api/media/file/plate.webp', alt: 'A plate'})} />);

    expect(screen.getByLabelText('A plate').props.source).toEqual({
      uri: `${CMS_URL}/api/media/file/plate.webp`,
    });
  });

  it('shows a placeholder when the CMS published no image', async () => {
    await render(<RemoteImage media={media({alt: 'A plate'})} />);

    expect(screen.getByTestId('image-placeholder')).toBeOnTheScreen();
  });

  it('shows a placeholder when there is no media at all', async () => {
    await render(<RemoteImage />);

    expect(screen.getByTestId('image-placeholder')).toBeOnTheScreen();
  });

  it('keeps describing the missing content when an image fails to load', async () => {
    /**
     * The accessibility half of a media outage. When the image errors the
     * component swaps to a placeholder, and the alt text is the only thing left
     * telling a screen-reader user what was meant to be there. Losing it turns
     * a degraded image into an entirely invisible one.
     */
    await render(
      <RemoteImage media={media({url: 'https://cdn.example.com/gone.webp', alt: 'A plate of tetelas'})} />,
    );

    const image = screen.getByLabelText('A plate of tetelas');

    await require('@testing-library/react-native').act(async () => {
      image.props.onError();
    });

    const placeholder = screen.getByTestId('image-placeholder');
    expect(placeholder).toBeOnTheScreen();
    expect(placeholder.props.accessibilityLabel).toBe('A plate of tetelas. Image unavailable.');
    expect(placeholder.props.accessible).toBe(true);
  });

  it('leaves an image published without alternative text out of the accessibility tree', async () => {
    /**
     * LIMITATION, recorded deliberately.
     *
     * An image with no alt text is marked `accessible={false}`, so assistive
     * technology skips it rather than announcing a filename. That is the right
     * behaviour for a decorative image and the wrong one for a dish photo - and
     * the component cannot tell the difference, because the CMS does not
     * distinguish "decorative" from "nobody filled this in".
     *
     * This test pins the current behaviour so a change is deliberate. The real
     * fix is editorial: require alt text, or add a decorative flag to the media
     * collection. See the README accessibility limitations.
     */
    await render(<RemoteImage media={media({url: 'https://cdn.example.com/plate.webp'})} />);

    // Stated through what is observable rather than by reaching into the
    // component: the image did render (no placeholder), and nothing in the
    // accessibility tree describes it.
    expect(screen.queryByTestId('image-placeholder')).toBeNull();
    expect(screen.queryByLabelText(/.+/)).toBeNull();
  });
});
