/**
 * Event Bus — Event-driven intelligence system
 * Triggers AI analysis on attendance events
 */

class EventBus {
  constructor() {
    this.listeners = new Map();
  }

  on(event, callback) {
    if (!this.listeners.has(event)) {
      this.listeners.set(event, []);
    }
    this.listeners.get(event).push(callback);
    return () => this.off(event, callback);
  }

  off(event, callback) {
    if (!this.listeners.has(event)) return;
    const callbacks = this.listeners.get(event).filter(cb => cb !== callback);
    this.listeners.set(event, callbacks);
  }

  async emit(event, data) {
    if (!this.listeners.has(event)) return [];
    const callbacks = this.listeners.get(event);
    const results = [];
    for (const callback of callbacks) {
      try {
        const result = await callback(data);
        results.push(result);
      } catch (error) {
        console.error(`[EventBus] Error in handler for '${event}':`, error.message);
      }
    }
    return results;
  }
}

// Singleton event bus
const eventBus = new EventBus();

// Event types
const EVENTS = {
  ATTENDANCE_MARKED: 'attendance:marked',
  SESSION_CREATED: 'session:created',
  SESSION_EXPIRED: 'session:expired',
  RISK_DETECTED: 'risk:detected',
  THRESHOLD_BREACH: 'threshold:breach',
  ANOMALY_DETECTED: 'anomaly:detected',
};

module.exports = { eventBus, EVENTS };
