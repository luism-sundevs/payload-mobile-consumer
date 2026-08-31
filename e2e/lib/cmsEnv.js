/**
 * Fetches live CMS navigation so Maestro assertions follow the content contract
 * instead of a hardcoded document id or a frozen editorial snapshot.
 */
const CMS_URL = process.env.CMS_URL || 'https://payload-cms-poc-seven.vercel.app';

const query = new URLSearchParams({
  platform: process.env.E2E_PLATFORM === 'android' ? 'android' : 'ios',
  market: 'MX',
  audience: 'guest',
  appVersion: '2.4.0',
});

const get = async path => {
  const response = await fetch(`${CMS_URL}/api/content/v1/${path}?${query.toString()}`, {
    headers: {Accept: 'application/json'},
  });
  if (!response.ok) {
    throw new Error(`CMS ${path} failed (${response.status}).`);
  }
  return response.json();
};

const firstText = value => {
  if (!value) return '';
  if (typeof value === 'string') return value;
  if (Array.isArray(value)) return firstText(value[0]);
  if (typeof value === 'object') {
    return firstText(value.headline || value.heading || value.title || value.body);
  }
  return '';
};

const load = async () => {
  const [bootstrap, home, menu, privacy] = await Promise.all([
    get('bootstrap'),
    get('pages/home'),
    get('pages/menu'),
    get('legal/privacy_policy'),
  ]);

  const nav = bootstrap.data?.navigation?.items || [];
  const menuItem = nav.find(item => item.destination?.path === '/menu');
  const privacyAction = (bootstrap.data?.alerts || [])
    .flatMap(alert => alert.actions || [])
    .find(action => action.href?.includes('privacy'));

  const homeHero = (home.data?.layout || []).find(block => block.blockType === 'restaurantHero');

  return {
    APP_ID:
      process.env.E2E_PLATFORM === 'android'
        ? 'com.mobilerestaurant'
        : 'org.reactjs.native.example.MobileRestaurant',
    MENU_TAB_LABEL: menuItem?.label || 'Menú',
    PRIVACY_ACTION_LABEL: privacyAction?.label || 'Ir a google',
    HOME_HEADLINE: firstText(homeHero) || home.data?.title || 'Casa Maíz',
    MENU_TITLE: menu.data?.title || 'Menu',
    PRIVACY_TITLE: privacy.data?.title || 'Aviso de privacidad',
    NOTICE: bootstrap.data?.operationalControls?.bannerMessage || '',
  };
};

module.exports = {load};
