/**
 * Part 3.2 - forward compatibility.
 *
 * The CMS ships independently of the application. A block type added next week
 * reaches a phone that was installed last year, and an editor can publish a
 * block with any optional field left empty. Neither may crash the React tree,
 * because a crash in a dynamically composed screen takes the whole screen with
 * it - including the content that did arrive intact.
 *
 * The baseline covers the unknown-block warning. It does not cover empty
 * collections, absent optional fields, or malformed media, which are the cases
 * an editor produces by accident every day.
 */

import {render, screen} from '@testing-library/react-native';
import React from 'react';

import {BlockRenderer} from '../../src/components/BlockRenderer';
import type {ContentBlock} from '../../src/types/content';

const renderBlock = async (block: unknown) =>
  render(<BlockRenderer block={block as ContentBlock} onNavigate={() => undefined} />);

/** Renders and returns whatever the tree produced, or throws the render error. */
const renderWithoutCrashing = async (block: unknown) => {
  const warn = jest.spyOn(console, 'warn').mockImplementation(() => undefined);
  try {
    const view = await renderBlock(block);
    return view.toJSON();
  } finally {
    warn.mockRestore();
  }
};

describe('unknown content', () => {
  it('renders nothing for a block type this build does not know', async () => {
    // A future block renders as absence, not as a crash. The user loses that
    // section and keeps the rest of the page.
    const tree = await renderWithoutCrashing({
      blockType: 'immersiveVideoTour',
      id: 'future-1',
      headline: 'Coming soon',
    });

    expect(tree).toBeNull();
  });

  it.each([
    ['a block with no type at all', {id: 'x'}],
    ['a block whose type is empty', {blockType: '', id: 'x'}],
    ['a block that is not an object', 'restaurantHero'],
    ['a null block', null],
  ])('survives %s', async (_label, block) => {
    await expect(renderWithoutCrashing(block)).resolves.not.toThrow();
  });
});

describe('incomplete but supported content', () => {
  it('renders a hero with no optional copy and no actions', async () => {
    const tree = await renderWithoutCrashing({blockType: 'restaurantHero', id: 'hero-1'});

    // The block still occupies the page - it just has nothing to say yet.
    expect(tree).not.toBeNull();
  });

  it('renders a card grid whose card list is empty', async () => {
    await renderBlock({blockType: 'cardGrid', id: 'cards-1', title: 'At the table', cards: []});

    // The heading the editor did publish must survive the empty collection.
    expect(screen.getByText('At the table')).toBeOnTheScreen();
  });

  it('renders a card grid with no cards field at all', async () => {
    await renderBlock({blockType: 'cardGrid', id: 'cards-2', title: 'Coming soon'});

    expect(screen.getByText('Coming soon')).toBeOnTheScreen();
  });

  it('renders a carousel with no slides', async () => {
    const tree = await renderWithoutCrashing({blockType: 'carousel', id: 'carousel-1', slides: []});

    expect(tree).not.toBeNull();
  });

  it('renders a promotion rail with no promotions', async () => {
    const tree = await renderWithoutCrashing({blockType: 'promoRail', id: 'promo-1', promotions: []});

    expect(tree).not.toBeNull();
  });

  it('omits the call to action when the editor published no label', async () => {
    // CTABlock renders its button only when a label exists. A button with no
    // text would be an unlabelled control, which is worse than no button.
    await renderBlock({
      blockType: 'restaurantCTA',
      id: 'cta-1',
      headline: 'Your table is ready',
      href: '/reservas',
    });

    expect(screen.getByText('Your table is ready')).toBeOnTheScreen();
    expect(screen.queryByRole('link')).toBeNull();
  });

  it('renders a call to action whose destination is missing', async () => {
    // The control is published with a label and nothing to open. It must still
    // render - and pressing it must do nothing rather than crash, which is
    // asserted in ContentDestinations.
    await renderBlock({
      blockType: 'restaurantCTA',
      id: 'cta-2',
      headline: 'Book a table',
      label: 'Book',
    });

    expect(screen.getByText('Book')).toBeOnTheScreen();
  });
});

describe('unusable media', () => {
  it.each([
    ['media with no url', {id: 'm1', alt: 'A plate of tetelas'}],
    ['media with a null url', {id: 'm2', url: null, alt: 'A plate of tetelas'}],
    ['no media at all', undefined],
  ])('renders an image block with %s', async (_label, media) => {
    await renderBlock({blockType: 'imageBlock', id: 'image-1', image: media, caption: 'Tetelas'});

    // The caption - real editorial content - must not be lost because the
    // image behind it could not be resolved.
    expect(screen.getByText('Tetelas')).toBeOnTheScreen();
  });

  it('falls back to a placeholder when an image cannot be resolved', async () => {
    await renderBlock({blockType: 'imageBlock', id: 'image-2', image: {id: 'm3', alt: 'Tetelas'}});

    expect(screen.getByTestId('image-placeholder')).toBeOnTheScreen();
  });
});
