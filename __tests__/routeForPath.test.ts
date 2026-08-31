import {routeForPath} from '../src/navigation/routeForPath';

test('maps CMS destinations to native routes independently of document ids', () => {
  expect(routeForPath('/')).toEqual({name: 'Home'});
  expect(routeForPath('/menu')).toEqual({name: 'Menu'});
  expect(routeForPath('/reservas')).toEqual({name: 'Reservations'});
  expect(routeForPath('/legal/privacy_policy')).toEqual({
    name: 'Legal',
    params: {key: 'privacy_policy'},
  });
});

test('leaves unknown CMS paths for the website fallback', () => {
  expect(routeForPath('/posts/story')).toBeNull();
  expect(routeForPath('/reservas/widget')).toBeNull();
});
