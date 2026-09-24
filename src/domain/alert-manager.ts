/**
 * AlertManager
 * 
 * Manages alert lifecycle: display, dismiss, storage.
 * Respects dismissible flag + user interactions.
 */

/**
 * Alert from CMS
 */
export interface Alert {
  id: string;
  title: string;
  message?: string;
  dismissible: boolean;
  priority: number;
  revision: string; // ISO datetime
  actions?: Array<{ label: string; href: string }>;
  placement?: string; // 'top' | 'inline' | 'modal'
  pageSlugs?: string[]; // Show on specific pages
  frequency?: Record<string, unknown>; // Throttling rules
  trigger?: Record<string, unknown>; // Conditional display
  image?: unknown; // Media asset
  eyebrow?: string;
}

/**
 * Dismissed alert record
 */
export interface DismissedAlert {
  alertId: string;
  dismissedAt: string; // ISO datetime
  userAction: 'manual' | 'timeout' | 'action';
}

/**
 * Alert display state
 */
export interface AlertDisplayState {
  alertId: string;
  visible: boolean;
  dismissible: boolean;
  reason?: string;
}

/**
 * AlertManager
 * Handles alert display logic, dismissal, and storage
 */
export class AlertManager {
  private dismissedAlerts: Map<string, DismissedAlert> = new Map();
  private displayedAlerts: Map<string, AlertDisplayState> = new Map();

  /**
   * Check if alert should be displayed
   * Respects dismissible flag + dismissal history
   */
  shouldDisplay(alert: Alert, currentPage?: string): { should: boolean; reason?: string } {
    // Check if already dismissed
    if (this.isDismissed(alert.id)) {
      return { should: false, reason: `Alert ${alert.id} already dismissed` };
    }

    // Check page-specific visibility
    if (alert.pageSlugs && alert.pageSlugs.length > 0) {
      if (!currentPage || !alert.pageSlugs.includes(currentPage)) {
        return { should: false, reason: `Alert ${alert.id} not applicable to page ${currentPage}` };
      }
    }

    // Check trigger conditions (simplified)
    if (alert.trigger) {
      // Future: Evaluate complex trigger logic
      // For now, assume trigger is met if present
    }

    return { should: true };
  }

  /**
   * Display alert
   */
  display(alert: Alert, placement: string = alert.placement || 'inline'): AlertDisplayState {
    const state: AlertDisplayState = {
      alertId: alert.id,
      visible: true,
      dismissible: alert.dismissible,
      reason: `Displaying alert ${alert.id} at ${placement}`,
    };

    this.displayedAlerts.set(alert.id, state);
    return state;
  }

  /**
   * Dismiss alert
   * Risk: respect dismissible flag (D1 safety)
   */
  dismiss(alertId: string, userAction: 'manual' | 'timeout' | 'action' = 'manual'): {
    dismissed: boolean;
    reason?: string;
  } {
    const state = this.displayedAlerts.get(alertId);

    if (!state) {
      return { dismissed: false, reason: `Alert ${alertId} not displayed` };
    }

    if (!state.dismissible) {
      return { dismissed: false, reason: `Alert ${alertId} is not dismissible` };
    }

    const dismissed: DismissedAlert = {
      alertId,
      dismissedAt: new Date().toISOString(),
      userAction,
    };

    this.dismissedAlerts.set(alertId, dismissed);
    this.displayedAlerts.delete(alertId);

    return { dismissed: true };
  }

  /**
   * Check if alert has been dismissed
   */
  isDismissed(alertId: string): boolean {
    return this.dismissedAlerts.has(alertId);
  }

  /**
   * Get all currently displayed alerts
   */
  getCurrentAlerts(): AlertDisplayState[] {
    return Array.from(this.displayedAlerts.values());
  }

  /**
   * Get dismissal history
   */
  getDismissalHistory(): DismissedAlert[] {
    return Array.from(this.dismissedAlerts.values());
  }

  /**
   * Reset all dismissals (for testing or logout)
   */
  resetDismissals() {
    this.dismissedAlerts.clear();
  }

  /**
   * Reset displayed alerts
   */
  resetDisplayed() {
    this.displayedAlerts.clear();
  }

  /**
   * Clear everything
   */
  clear() {
    this.dismissedAlerts.clear();
    this.displayedAlerts.clear();
  }

  /**
   * Validate alert structure (before display)
   */
  validate(alert: unknown): alert is Alert {
    if (typeof alert !== 'object' || alert === null) {
      return false;
    }

    const a = alert as Record<string, unknown>;
    return (
      typeof a.id === 'string' &&
      typeof a.title === 'string' &&
      typeof a.dismissible === 'boolean' &&
      typeof a.priority === 'number' &&
      typeof a.revision === 'string'
    );
  }
}

/**
 * Global alert manager singleton
 */
export const alertManager = new AlertManager();

export default AlertManager;
