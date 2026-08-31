import {absoluteMediaURL} from '../src/api/content';
import {isCachedEnvelopeValid} from '../src/api/cache';

test('expires cached envelopes at nextChangeAt using controlled time', () => {
  const nextChangeAt = '2026-10-25T04:15:00.000Z';
  const justBefore = Date.parse(nextChangeAt) - 1;
  const atBoundary = Date.parse(nextChangeAt);

  expect(isCachedEnvelopeValid({data: {slug: 'home'}, nextChangeAt}, justBefore)).toBe(true);
  expect(isCachedEnvelopeValid({data: {slug: 'home'}, nextChangeAt}, atBoundary)).toBe(false);
});

test('treats missing media as undefined instead of concatenating the CMS origin', () => {
  expect(absoluteMediaURL(undefined)).toBeUndefined();
  expect(absoluteMediaURL('https://cdn.example.com/a.webp')).toBe('https://cdn.example.com/a.webp');
  expect(absoluteMediaURL('/api/media/file/a.webp')).toBe(
    'https://payload-cms-poc-seven.vercel.app/api/media/file/a.webp',
  );
});
