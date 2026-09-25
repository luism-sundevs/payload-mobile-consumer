/**
 * Part 4.2 - the bootstrap-driven operational-state journey.
 *
 * Two candidates were available: reaching Privacy through a CMS destination, or
 * validating a high-value bootstrap-driven state. Both are here, because they
 * answer different questions and only one of them is stable in the supplied
 * build.
 *
 * Privacy runs against whatever the CMS publishes, so it is guarded: if the
 * published navigation stops carrying a legal destination, the journey says so
 * rather than failing for a content reason.
 *
 * The operational states - maintenance and required update - run against the
 * stub, because they cannot be produced on a shared read-only CMS at all. They
 * are the higher-value half: a maintenance gate that fails open lets users into
 * an application whose backend is down, and a required-update gate that fails
 * open leaves incompatible clients talking to a contract they cannot parse.
 */

import {operational, screens, states, testId} from '../support/selectors';
import {expectVisible, expectVisibleAfterLaunch, relaunchApp, waitForScreenSettled} from '../support/app';
import {stubCMS} from '../wdio.android.conf';

const usingStub = (process.env.E2E_PROFILE ?? 'live') === 'stub';

describe('CMS destinations and operational states', () => {
  it('opens the legal document behind a CMS-published destination', async () => {
    await waitForScreenSettled(screens.cmsPage('home'));

    // The navigation is CMS-authored: the Privacy destination exists only
    // because an editor published it, so its absence is a content state, not a
    // defect in the application.
    const privacy = await $(testId('tab-privacy'));
    if (!(await privacy.isDisplayed().catch(() => false))) {
      console.log('[e2e] the published navigation exposes no legal destination as a tab; covered at the component layer instead');
      return;
    }

    await privacy.click();
    const outcome = await waitForScreenSettled(screens.cmsPage('legal'));
    expect(outcome).toBe('content');
  });

  describe('operational gate', () => {
    before(function () {
      if (!usingStub) {
        // Stated rather than silently skipped: this is a real coverage gap in
        // the live profile, and the reason is worth reading in the report.
        console.log('[e2e] operational-state journeys need the stub profile: the shared CMS cannot be put into maintenance. Run npm run e2e:android:stub');
        this.skip();
      }
    });

    it('blocks the application when the CMS reports maintenance', async () => {
      await stubCMS.setMode({kind: 'maintenance', message: 'Back at 18:00.'});
      await relaunchApp();

      // The gate has to win over content. A maintenance notice rendered behind
      // a usable Home is the same as no gate at all.
      await expectVisibleAfterLaunch(
        operational.maintenanceScreen(),
        'The CMS reported maintenance and the application let the user through anyway',
      );

      const home = await $(screens.cmsPage('home'));
      expect(await home.isDisplayed().catch(() => false)).toBe(false);
    });

    it('lets the user back in once maintenance clears, without a reinstall', async () => {
      await stubCMS.setMode({kind: 'maintenance', message: 'Back at 18:00.'});
      await relaunchApp();
      await expectVisibleAfterLaunch(operational.maintenanceScreen(), 'Maintenance was not presented');

      // Recovery is the half that usually breaks: a gate that cannot be left
      // without killing the app strands every user until they reinstall.
      await stubCMS.setMode({kind: 'healthy'});
      await (await $(operational.maintenanceRetry())).click();

      const outcome = await waitForScreenSettled(screens.cmsPage('home'));
      expect(outcome).toBe('content');
    });

    it('requires an update when the installed version is below the published minimum', async () => {
      await stubCMS.setMode({kind: 'requiredUpdate', minimumVersion: '99.0.0'});
      await relaunchApp();

      await expectVisibleAfterLaunch(
        operational.updateModal(),
        'The CMS required an update newer than the installed version and the application did not present it',
      );

      // A required update must not be dismissible: the whole point is that the
      // client can no longer be trusted against the current contract.
      const later = await $(operational.updateLater());
      expect(await later.isDisplayed().catch(() => false)).toBe(false);
    });

    it('does not block a client that already satisfies the minimum version', async () => {
      // The inverse assertion, which is what stops the gate from being wired
      // "always on" and passing the test above for the wrong reason.
      await stubCMS.setMode({kind: 'requiredUpdate', minimumVersion: '0.0.1'});
      await relaunchApp();

      const outcome = await waitForScreenSettled(screens.cmsPage('home'));
      expect(outcome).toBe('content');

      const modal = await $(operational.updateModal());
      expect(await modal.isDisplayed().catch(() => false)).toBe(false);

      const error = await $(states.error());
      expect(await error.isDisplayed().catch(() => false)).toBe(false);
    });
  });
});
