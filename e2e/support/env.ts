/**
 * The application under test. Taken from configuration rather than from the
 * live session: the session capability is typed as an open bag, and an app id
 * that silently falls back to a default would make a relaunch quietly restart
 * the wrong application.
 *
 * Lives in its own module, separate from `app.ts` and `selectors.ts`, because
 * both need it and importing it from either would create a circular import.
 */
export const APP_ID = {
  android: process.env.ANDROID_APP_ID ?? 'com.mobilerestaurant',
  ios: process.env.IOS_BUNDLE_ID ?? 'org.reactjs.native.example.MobileRestaurant',
} as const;
