export type NativeRoute =
  | {name: 'Home'}
  | {name: 'Menu'}
  | {name: 'Reservations'}
  | {name: 'Reorder'}
  | {name: 'Legal'; params: {key: string}};

/**
 * Resolves a CMS destination path to an in-app route.
 * Unknown internal paths are left for the caller to open on the website.
 */
export const routeForPath = (path: string): NativeRoute | null => {
  if (path === '/') return {name: 'Home'};
  if (path === '/menu') return {name: 'Menu'};
  if (path === '/reservas') return {name: 'Reservations'};
  if (path === '/reorder') return {name: 'Reorder'};
  if (path.startsWith('/legal/')) {
    return {name: 'Legal', params: {key: path.replace('/legal/', '')}};
  }
  return null;
};
