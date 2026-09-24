/**
 * Part 3.1 - dynamic rendering.
 *
 * A CMS layout is an ordered array that editors reorder freely. A test that
 * reaches for `layout[0]` encodes today's editorial decision as a requirement
 * and turns the next content change into a false failure.
 *
 * So every assertion here locates a block by its own identity and checks that
 * it received its own content. The suite is then indifferent to order, which is
 * proven directly: the same layout is rendered forwards and reversed and must
 * produce the same set of content.
 */

import {render, screen} from '@testing-library/react-native';
import React from 'react';

import {BlockRenderer} from '../../src/components/BlockRenderer';
import type {ContentBlock} from '../../src/types/content';

const hero = {
  blockType: 'restaurantHero',
  id: 'hero-1',
  eyebrow: 'Since 1974',
  headline: 'Corn remembers',
  description: 'Wood fire, nixtamal, and a long table.',
  actions: [{label: 'See the menu', href: '/menu'}],
} as unknown as ContentBlock;

const cardGrid = {
  blockType: 'cardGrid',
  id: 'cards-1',
  eyebrow: 'From the milpa',
  title: 'At the table',
  cards: [
    {title: 'Blue corn tetela', description: 'Beans, avocado leaf.', price: '180'},
    {title: 'Mushroom taco', description: 'Hoja santa, salsa macha.', price: '160'},
  ],
} as unknown as ContentBlock;

const textBlock = {
  blockType: 'textBlock',
  id: 'text-1',
  eyebrow: 'Our kitchen',
  heading: 'Eating here is sitting by the fire',
  body: 'Everything begins with the corn.',
} as unknown as ContentBlock;

const cta = {
  blockType: 'restaurantCTA',
  id: 'cta-1',
  headline: 'Your table is ready',
  description: 'Book in a couple of taps.',
  label: 'Book a table',
  href: '/reservas',
} as unknown as ContentBlock;

const layout = [hero, cardGrid, textBlock, cta];

const renderLayout = async (blocks: ContentBlock[]) =>
  render(
    <>
      {blocks.map(block => (
        <BlockRenderer block={block} key={String(block.id)} onNavigate={() => undefined} />
      ))}
    </>,
  );

/** Every piece of content the layout above should put on screen. */
const expectedContent = [
  'Corn remembers',
  'Wood fire, nixtamal, and a long table.',
  'See the menu',
  'At the table',
  'Blue corn tetela',
  'Beans, avocado leaf.',
  'Mushroom taco',
  'Eating here is sitting by the fire',
  'Everything begins with the corn.',
  'Your table is ready',
  'Book a table',
];

describe('page composition', () => {
  it('renders the content of every supported block in the layout', async () => {
    await renderLayout(layout);

    for (const content of expectedContent) {
      expect(screen.getByText(content)).toBeOnTheScreen();
    }
  });

  it('renders the same content when the CMS reorders the layout', async () => {
    // The point of the test: nothing above depends on position, so reversing
    // the array must change nothing that a user can observe.
    await renderLayout([...layout].reverse());

    for (const content of expectedContent) {
      expect(screen.getByText(content)).toBeOnTheScreen();
    }
  });

  it('gives each block its own content and not a neighbouring block content', async () => {
    /**
     * Guards against the subtlest failure in a block renderer: props wired to
     * the wrong block. Rendering a single block in isolation and asserting that
     * only its own content appears catches a cross-wiring that a whole-layout
     * assertion would miss, because with every block present every string is on
     * screen regardless of who rendered it.
     */
    await renderLayout([cardGrid]);

    expect(screen.getByText('At the table')).toBeOnTheScreen();
    expect(screen.getByText('Blue corn tetela')).toBeOnTheScreen();
    expect(screen.queryByText('Corn remembers')).toBeNull();
    expect(screen.queryByText('Your table is ready')).toBeNull();
  });

  it('presents block headings as headings rather than as plain text', async () => {
    // The heading role is how a screen-reader user skims a long CMS page. It
    // is also the only structure a dynamically composed page has.
    await renderLayout(layout);

    const headings = screen.getAllByRole('header');
    const headingText = headings.map(heading => String(heading.props.children));

    expect(headingText).toContain('Corn remembers');
    expect(headingText).toContain('At the table');
    expect(headingText).toContain('Eating here is sitting by the fire');
    expect(headingText).toContain('Your table is ready');
  });

  it('renders repeated content within a block once per entry', async () => {
    // Cards are keyed by title in the shipped component. Two dishes sharing a
    // name is entirely possible in a menu, and losing one silently would be a
    // missing item on a restaurant's menu.
    const duplicated = {
      ...(cardGrid as unknown as Record<string, unknown>),
      cards: [
        {title: 'Special', description: 'Tuesday version.', price: '180'},
        {title: 'Special', description: 'Friday version.', price: '200'},
      ],
    } as unknown as ContentBlock;

    await renderLayout([duplicated]);

    expect(screen.getByText('Tuesday version.')).toBeOnTheScreen();
    expect(screen.getByText('Friday version.')).toBeOnTheScreen();
  });
});
