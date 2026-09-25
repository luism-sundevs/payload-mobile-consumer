/**
 * Part 4.1 - the CMS-driven Home to Menu journey.
 *
 * The critical path: the application launches, fetches its bootstrap, builds a
 * tab bar out of CMS-authored navigation, renders a CMS-composed Home, and
 * moves to a CMS-composed Menu. If this journey works, the content pipeline
 * works end to end on a real device.
 *
 * Assertions are on what the contract guarantees - that a screen carrying CMS
 * content appears, that it holds the blocks the contract delivered - never on a
 * database id and never on a specific line of editorial copy. An editor
 * renaming a dish must not turn this journey red.
 */

import {alerts, screens, states, tabs} from '../support/selectors';
import {expectGone, expectVisible, waitForScreenSettled} from '../support/app';

describe('CMS-driven navigation from Home to Menu', () => {
  it('launches into Home with content the CMS delivered', async () => {
    const outcome = await waitForScreenSettled(screens.cmsPage('home'));

    expect(outcome).toBe('content');

    // The list is the CMS layout. An empty one means bootstrap succeeded and
    // page delivery did not, which is a different defect from a failed launch
    // and deserves a different message.
    const list = await expectVisible(
      screens.cmsPageList('home'),
      'Home rendered its shell but no CMS layout, so page delivery failed while bootstrap succeeded',
    );

    const blocks = await list.$$('*');
    expect(blocks.length).toBeGreaterThan(0);
  });

  it('dismisses the CMS notice without losing the page underneath', async () => {
    // The notice is published content, so it may or may not be there. Its
    // absence is not a failure; its refusal to close is.
    const notice = await $(alerts.topBar());
    const present = await notice.isDisplayed().catch(() => false);

    if (!present) {
      console.log('[e2e] no top-bar notice is currently published; nothing to dismiss');
      return;
    }

    const dismiss = await $(alerts.dismissTopBar());
    if (!(await dismiss.isDisplayed().catch(() => false))) {
      console.log('[e2e] the published notice is not dismissible by design');
      return;
    }

    await dismiss.click();
    await expectGone(alerts.topBar(), 'The notice stayed on screen after being dismissed');

    // Dismissing a notice must not take the page with it.
    await expectVisible(screens.cmsPage('home'), 'Home disappeared when the notice was dismissed');
  });

  it('reaches Menu through the CMS-labelled tab and renders its own content', async () => {
    const menuTab = await expectVisible(
      tabs.menu(),
      'The Menu tab is built from the CMS navigation, so its absence means navigation was not delivered',
    );

    await menuTab.click();

    const outcome = await waitForScreenSettled(screens.cmsPage('menu'));
    expect(outcome).toBe('content');

    await expectVisible(
      screens.cmsPageList('menu'),
      'Menu opened but delivered no layout, so the user sees an empty menu',
    );

    // The user-visible outcome that matters: this is Menu, not Home still on
    // screen behind a changed tab highlight.
    const home = await $(screens.cmsPage('home'));
    expect(await home.isDisplayed().catch(() => false)).toBe(false);
  });

  it('returns to Home with its content intact', async () => {
    // Coming back must not re-trigger a full load with a spinner over content
    // that is already cached, and must not land on an error.
    await (await $(tabs.home())).click();

    const outcome = await waitForScreenSettled(screens.cmsPage('home'));
    expect(outcome).toBe('content');

    const error = await $(states.error());
    expect(await error.isDisplayed().catch(() => false)).toBe(false);
  });
});
