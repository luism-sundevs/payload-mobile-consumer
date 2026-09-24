/**
 * Alert & Operational State Fixtures
 *
 * Test data for alert rendering, dismissal, and operational controls.
 * Used by D1, D3 (navigation) and operational state tests.
 */

/**
 * Valid alert payloads
 */
export const validAlerts = {
  maintenance: {
    id: 'alert-maint-001',
    title: 'Scheduled Maintenance',
    message: 'We are performing system maintenance. Service will be unavailable from 2-3 AM.',
    dismissible: true,
    priority: 1,
    revision: '2026-09-21T12:00:00Z',
    actions: [
      {
        label: 'Learn More',
        href: 'https://status.example.com',
      },
    ],
  },

  promo: {
    id: 'alert-promo-001',
    title: 'Special Offer',
    message: '20% off this weekend on orders over $50',
    dismissible: true,
    priority: 2,
    revision: '2026-09-21T10:00:00Z',
    actions: [
      {
        label: 'Claim Offer',
        href: 'casamaiz://promos/weekend-20off',
      },
    ],
  },

  warning: {
    id: 'alert-warn-001',
    title: 'Service Degradation',
    message: 'Online ordering is temporarily slow. Please try again.',
    dismissible: false,
    priority: 1,
    revision: '2026-09-21T14:30:00Z',
    actions: [],
  },

  info: {
    id: 'alert-info-001',
    title: 'New Hours',
    message: 'We are now open until 11 PM on weekdays.',
    dismissible: true,
    priority: 3,
    revision: '2026-09-20T09:00:00Z',
    actions: [],
  },

  critical: {
    id: 'alert-crit-001',
    title: 'Service Unavailable',
    message: 'The restaurant is temporarily closed for health inspections.',
    dismissible: false,
    priority: 1,
    revision: '2026-09-21T15:00:00Z',
    actions: [
      {
        label: 'Call us',
        href: 'tel:+1234567890',
      },
    ],
  },
};

/**
 * Alerts with various configurations
 */
export const alertVariants = {
  longMessage: {
    id: 'alert-long',
    title: 'Important Notice',
    message:
      'Due to recent regulations, we have updated our menu and sourcing practices. ' +
      'All ingredients are now locally sourced from certified organic farms. ' +
      'We believe this change will enhance the quality and sustainability of our offerings. ' +
      'Thank you for your continued support.',
    dismissible: true,
    priority: 2,
    revision: new Date().toISOString(),
    actions: [
      {
        label: 'Read Full Update',
        href: 'https://blog.example.com/sourcing-update',
      },
    ],
  },

  multipleActions: {
    id: 'alert-multi-action',
    title: 'App Update Available',
    message: 'Version 2.5 is now available with new features and bug fixes.',
    dismissible: true,
    priority: 2,
    revision: new Date().toISOString(),
    actions: [
      {
        label: 'Update Now',
        href: 'https://appstore.example.com/casamaiz',
      },
      {
        label: 'Release Notes',
        href: 'https://blog.example.com/v2.5-release',
      },
    ],
  },

  noActions: {
    id: 'alert-no-action',
    title: 'FYI',
    message: 'Just a heads up that we have updated our privacy policy.',
    dismissible: true,
    priority: 3,
    revision: new Date().toISOString(),
    actions: [],
  },

  nonDismissible: {
    id: 'alert-required',
    title: 'Required Notice',
    message: 'Service terms have changed. Please review before continuing.',
    dismissible: false,
    priority: 1,
    revision: new Date().toISOString(),
    actions: [
      {
        label: 'View Terms',
        href: 'casamaiz://legal/terms',
      },
    ],
  },
};

/**
 * Page-specific alert configurations
 */
export const pageSpecificAlerts = {
  homePageAlert: {
    id: 'alert-home',
    title: 'Welcome Back',
    message: 'You have a pending reservation for today at 7 PM.',
    dismissible: true,
    priority: 2,
    revision: new Date().toISOString(),
    pages: ['home'],
    actions: [
      {
        label: 'View Reservation',
        href: 'casamaiz://reservations',
      },
    ],
  },

  menuPageAlert: {
    id: 'alert-menu',
    title: 'Item Unavailable',
    message: 'Our signature dish is temporarily out of stock.',
    dismissible: true,
    priority: 2,
    revision: new Date().toISOString(),
    pages: ['menu'],
    actions: [],
  },

  checkoutPageAlert: {
    id: 'alert-checkout',
    title: 'Order Limit',
    message: 'Your order exceeds the daily limit. Please reduce quantity.',
    dismissible: false,
    priority: 1,
    revision: new Date().toISOString(),
    pages: ['checkout', 'order'],
    actions: [],
  },
};

/**
 * Alerts with deep link destinations
 */
export const alertsWithDeepLinks = {
  deepLinkPromo: {
    id: 'alert-deep-promo',
    title: 'Limited Time Offer',
    message: 'Check out our weekend special menu.',
    dismissible: true,
    priority: 2,
    revision: new Date().toISOString(),
    actions: [
      {
        label: 'View Menu',
        href: 'casamaiz://menu/specials',
      },
    ],
  },

  deepLinkReservation: {
    id: 'alert-deep-reservation',
    title: 'Book Your Seat',
    message: 'Happy hour is happening now. Make a reservation.',
    dismissible: true,
    priority: 2,
    revision: new Date().toISOString(),
    actions: [
      {
        label: 'Reserve',
        href: 'casamaiz://reservations',
      },
    ],
  },

  deepLinkExternal: {
    id: 'alert-deep-external',
    title: 'Visit Our Blog',
    message: 'Read about our new dishes on our blog.',
    dismissible: true,
    priority: 3,
    revision: new Date().toISOString(),
    actions: [
      {
        label: 'Read Now',
        href: 'https://blog.example.com',
      },
    ],
  },
};

/**
 * Invalid/edge case alerts
 */
export const invalidAlerts = {
  missingId: {
    title: 'No ID',
    message: 'This alert is missing an ID.',
    dismissible: true,
    priority: 1,
    revision: new Date().toISOString(),
  },

  missingTitle: {
    id: 'alert-no-title',
    message: 'Title is missing.',
    dismissible: true,
    priority: 1,
    revision: new Date().toISOString(),
  },

  missingMessage: {
    id: 'alert-no-message',
    title: 'No Message',
    dismissible: true,
    priority: 1,
    revision: new Date().toISOString(),
  },

  emptyAlert: {},

  nullAlert: null,

  undefinedAlert: undefined,

  invalidPriority: {
    id: 'alert-invalid-priority',
    title: 'Invalid Priority',
    message: 'Priority is not a number.',
    dismissible: true,
    priority: 'high', // Should be number
    revision: new Date().toISOString(),
  },
};

/**
 * Operational controls (related to alerts)
 */
export const operationalControls = {
  closed: {
    status: 'closed',
    reason: 'Health Inspection',
    reopensAt: '2026-09-22T12:00:00Z',
    message: 'We are temporarily closed. Thank you for your patience.',
  },

  reducedHours: {
    status: 'limited',
    reason: 'Staff Shortage',
    availableFrom: '2026-09-21T17:00:00Z',
    availableUntil: '2026-09-21T22:00:00Z',
    message: 'We are operating with limited hours today.',
  },

  normal: {
    status: 'open',
    reason: null,
    message: null,
  },
};

/**
 * Factory: Create a basic alert
 */
export function createAlert(
  id: string,
  title: string,
  message: string,
  priority: number = 2
) {
  return {
    id,
    title,
    message,
    dismissible: true,
    priority,
    revision: new Date().toISOString(),
    actions: [],
  };
}

/**
 * Factory: Create an alert with actions
 */
export function createAlertWithActions(
  id: string,
  title: string,
  message: string,
  actions: Array<{ label: string; href: string }> = []
) {
  return {
    id,
    title,
    message,
    dismissible: true,
    priority: 2,
    revision: new Date().toISOString(),
    actions,
  };
}

/**
 * Factory: Create multiple alerts
 */
export function createAlerts(count: number): any[] {
  return Array.from({ length: count }, (_, i) =>
    createAlert(`alert-${i}`, `Alert ${i}`, `Message for alert ${i}`, (i % 3) + 1)
  );
}

/**
 * Batch: Common alert states
 */
export const alertStates = {
  dismissed: {
    alerts: [validAlerts.promo],
    dismissedIds: ['alert-promo-001'],
  },

  stacked: {
    alerts: [validAlerts.maintenance, validAlerts.promo, validAlerts.info],
    dismissedIds: [],
  },

  empty: {
    alerts: [],
    dismissedIds: [],
  },

  allDismissed: {
    alerts: [validAlerts.promo],
    dismissedIds: ['alert-promo-001'],
  },
};
