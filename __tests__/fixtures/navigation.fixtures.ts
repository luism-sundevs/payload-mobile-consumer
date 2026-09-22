/**
 * Navigation & Destination Fixtures
 *
 * Test data for routing, deep links, and destination resolution.
 * Used by D1, D2, D3 navigation tests.
 */

/**
 * Valid internal route destinations
 */
export const validInternalRoutes = {
  home: {
    key: 'home',
    path: '/',
    supportedPlatforms: ['ios', 'android'],
  },

  menu: {
    key: 'menu',
    path: '/menu',
    supportedPlatforms: ['ios', 'android'],
  },

  privacy: {
    key: 'privacy',
    path: '/privacy',
    supportedPlatforms: ['ios', 'android'],
  },

  reservations: {
    key: 'reservations',
    path: '/reservations',
    supportedPlatforms: ['ios', 'android'],
  },

  order: {
    key: 'order',
    path: '/order',
    supportedPlatforms: ['android'],
  },

  settings: {
    key: 'settings',
    path: '/settings',
    supportedPlatforms: ['ios', 'android'],
  },

  profile: {
    key: 'profile',
    path: '/profile',
    supportedPlatforms: ['ios', 'android'],
  },
};

/**
 * Deep link destinations (casamaiz:// protocol)
 */
export const deepLinks = {
  homeDeep: 'casamaiz://home',
  menuDeep: 'casamaiz://menu/appetizers',
  privacyDeep: 'casamaiz://legal/privacy',
  reservationsDeep: 'casamaiz://reservations',
  profileDeep: 'casamaiz://profile/view',
};

/**
 * External URL destinations (fallback)
 */
export const externalUrls = {
  website: 'https://www.casamaiz.example.com',
  reservationSite: 'https://reservations.casamaiz.example.com',
  instagram: 'https://instagram.com/casamaiz',
  facebook: 'https://facebook.com/casamaiz',
  helpCenter: 'https://help.casamaiz.example.com',
  privacy: 'https://www.casamaiz.example.com/privacy',
  terms: 'https://www.casamaiz.example.com/terms',
};

/**
 * Invalid destinations (should fail gracefully or fallback)
 */
export const invalidDestinations = {
  nonExistentRoute: {
    key: 'nonexistent',
    path: '/nonexistent',
    supportedPlatforms: ['ios', 'android'],
  },

  malformedDeepLink: 'casamaiz:///malformed',
  
  invalidUrl: 'not-a-url',
  
  emptyDestination: {
    key: '',
    path: '',
    supportedPlatforms: [],
  },

  nullDestination: null,

  undefinedDestination: undefined,
};

/**
 * Platform-specific destinations (H1 risk)
 */
export const platformSpecificDestinations = {
  androidOnly: {
    key: 'order',
    path: '/order',
    supportedPlatforms: ['android'],
  },

  iosOnly: {
    key: 'applepay',
    path: '/checkout/applepay',
    supportedPlatforms: ['ios'],
  },

  bothPlatforms: {
    key: 'menu',
    path: '/menu',
    supportedPlatforms: ['ios', 'android'],
  },
};

/**
 * Real-world CMS navigation links
 */
export const cmsNavigationLinks = {
  mainMenuHome: {
    label: 'Home',
    destination: validInternalRoutes.home,
  },

  mainMenuMenu: {
    label: 'Menu',
    destination: validInternalRoutes.menu,
  },

  mainMenuPrivacy: {
    label: 'Privacy Policy',
    destination: validInternalRoutes.privacy,
  },

  footer: {
    label: 'Visit Our Website',
    destination: {
      key: 'external',
      path: externalUrls.website,
      supportedPlatforms: ['ios', 'android'],
    },
  },

  promoLink: {
    label: 'Make a Reservation',
    destination: validInternalRoutes.reservations,
  },

  socialInstagram: {
    label: 'Follow us on Instagram',
    destination: {
      key: 'external',
      path: externalUrls.instagram,
      supportedPlatforms: ['ios', 'android'],
    },
  },
};

/**
 * Navigation menu structure
 */
export const navigationMenu = {
  id: 'nav-1',
  name: 'Main',
  items: [
    {
      label: 'Home',
      destination: validInternalRoutes.home,
    },
    {
      label: 'Menu',
      destination: validInternalRoutes.menu,
    },
    {
      label: 'Order Online',
      destination: validInternalRoutes.order,
    },
    {
      label: 'Reservations',
      destination: validInternalRoutes.reservations,
    },
    {
      label: 'Privacy',
      destination: validInternalRoutes.privacy,
    },
  ],
};

/**
 * Nested/submenu navigation
 */
export const nestedNavigation = {
  id: 'nav-complete',
  name: 'Full Menu',
  items: [
    {
      label: 'Home',
      destination: validInternalRoutes.home,
    },
    {
      label: 'Menu',
      destination: validInternalRoutes.menu,
      submenu: [
        {
          label: 'Appetizers',
          destination: {
            key: 'menu-appetizers',
            path: '/menu/appetizers',
            supportedPlatforms: ['ios', 'android'],
          },
        },
        {
          label: 'Mains',
          destination: {
            key: 'menu-mains',
            path: '/menu/mains',
            supportedPlatforms: ['ios', 'android'],
          },
        },
      ],
    },
  ],
};

/**
 * Factory: Create a valid destination
 */
export function createDestination(
  key: string,
  path: string,
  platforms: ('ios' | 'android')[] = ['ios', 'android']
) {
  return {
    key,
    path,
    supportedPlatforms: platforms,
  };
}

/**
 * Factory: Create a navigation item
 */
export function createNavigationItem(
  label: string,
  destinationKey: string,
  destinationPath: string
) {
  return {
    label,
    destination: createDestination(destinationKey, destinationPath),
  };
}

/**
 * Factory: Create a menu with items
 */
export function createMenu(
  name: string,
  items: Array<{ label: string; key: string; path: string }> = []
) {
  return {
    id: `nav-${name.toLowerCase()}`,
    name,
    items: items.map(({ label, key, path }) =>
      createNavigationItem(label, key, path)
    ),
  };
}
