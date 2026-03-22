/**
 * Conversation Memory — AI Session Context Manager
 * 
 * Stores conversation context per user to enable
 * personalized, context-aware AI responses.
 * 
 * Uses in-memory storage with TTL-based expiry.
 * Production upgrade: swap to Redis for horizontal scaling.
 */

class ConversationMemory {
  constructor() {
    this.sessions = new Map();
    this.MAX_MESSAGES = 20;
    this.SESSION_TTL = 30 * 60 * 1000; // 30 minutes
    this.CLEANUP_INTERVAL = 5 * 60 * 1000; // 5 minutes

    // Periodic cleanup of expired sessions
    this._cleanupTimer = setInterval(() => this.cleanup(), this.CLEANUP_INTERVAL);
  }

  /**
   * Get or create session for a user
   */
  getSession(userId) {
    if (!this.sessions.has(userId)) {
      this.sessions.set(userId, {
        messages: [],
        context: {},
        createdAt: Date.now(),
        lastActivity: Date.now(),
        messageCount: 0,
      });
    }

    const session = this.sessions.get(userId);
    session.lastActivity = Date.now();
    return session;
  }

  /**
   * Add a message to the conversation history
   */
  addMessage(userId, role, content, metadata = {}) {
    const session = this.getSession(userId);
    
    session.messages.push({
      role, // 'user' or 'assistant'
      content,
      timestamp: Date.now(),
      metadata,
    });

    session.messageCount++;

    // Trim to max messages (keep most recent)
    if (session.messages.length > this.MAX_MESSAGES) {
      session.messages = session.messages.slice(-this.MAX_MESSAGES);
    }

    return session;
  }

  /**
   * Get conversation history for a user
   */
  getHistory(userId, limit = 10) {
    const session = this.getSession(userId);
    return session.messages.slice(-limit);
  }

  /**
   * Get the last N messages for context injection
   */
  getRecentContext(userId, count = 5) {
    const history = this.getHistory(userId, count);
    return history.map(msg => ({
      role: msg.role,
      content: msg.content,
      type: msg.metadata?.type || 'general',
    }));
  }

  /**
   * Store contextual data (e.g., last viewed course, risk level)
   */
  setContext(userId, key, value) {
    const session = this.getSession(userId);
    session.context[key] = value;
  }

  /**
   * Get contextual data
   */
  getContext(userId, key) {
    const session = this.getSession(userId);
    return session.context[key] || null;
  }

  /**
   * Build context summary for AI responses
   */
  buildContextSummary(userId) {
    const session = this.getSession(userId);
    const recentMessages = this.getRecentContext(userId, 5);
    
    const summary = {
      hasHistory: session.messages.length > 0,
      messageCount: session.messageCount,
      recentTopics: this._extractTopics(recentMessages),
      lastInteraction: session.messages.length > 0
        ? session.messages[session.messages.length - 1]
        : null,
      sessionDuration: Date.now() - session.createdAt,
      userContext: session.context,
    };

    return summary;
  }

  /**
   * Generate personalized greeting based on history
   */
  getPersonalizedGreeting(userId) {
    const session = this.getSession(userId);
    
    if (session.messages.length === 0) {
      return "Hey! I'm your AttendEase AI Copilot. Ask me anything about your attendance — try \"Will I be debarred?\" or \"Show my stats\".";
    }

    if (session.messageCount > 10) {
      return "Welcome back! I remember our conversation. What else would you like to know?";
    }

    const lastMsg = session.messages[session.messages.length - 1];
    if (lastMsg?.metadata?.type === 'copilot') {
      return "Hi again! Last time we checked your risk status. Want an update?";
    }

    return "Hey! Ready to continue. What would you like to know?";
  }

  /**
   * Clear session for a user
   */
  clearSession(userId) {
    this.sessions.delete(userId);
    return { cleared: true };
  }

  /**
   * Get session stats
   */
  getSessionStats(userId) {
    if (!this.sessions.has(userId)) {
      return { active: false };
    }

    const session = this.sessions.get(userId);
    return {
      active: true,
      messageCount: session.messageCount,
      historyLength: session.messages.length,
      sessionAge: Math.round((Date.now() - session.createdAt) / 1000),
      lastActivity: Math.round((Date.now() - session.lastActivity) / 1000),
      contextKeys: Object.keys(session.context),
    };
  }

  /**
   * Cleanup expired sessions
   */
  cleanup() {
    const now = Date.now();
    let cleaned = 0;

    for (const [userId, session] of this.sessions.entries()) {
      if (now - session.lastActivity > this.SESSION_TTL) {
        this.sessions.delete(userId);
        cleaned++;
      }
    }

    if (cleaned > 0) {
      console.log(`[ConversationMemory] Cleaned ${cleaned} expired sessions`);
    }
  }

  /**
   * Extract topics from recent messages for context
   */
  _extractTopics(messages) {
    const topicKeywords = {
      risk: ['risk', 'debarred', 'danger', 'critical'],
      attendance: ['attendance', 'present', 'absent', 'classes'],
      prediction: ['predict', 'will i', 'chance', 'probability'],
      recommendation: ['recommend', 'improve', 'suggest', 'help'],
      report: ['report', 'summary', 'export', 'download'],
      simulator: ['what if', 'simulate', 'if i attend', 'next classes'],
      search: ['show', 'find', 'below', 'above', 'students'],
    };

    const topics = new Set();

    for (const msg of messages) {
      if (msg.role !== 'user') continue;
      const lower = msg.content.toLowerCase();

      for (const [topic, keywords] of Object.entries(topicKeywords)) {
        if (keywords.some(k => lower.includes(k))) {
          topics.add(topic);
        }
      }
    }

    return Array.from(topics);
  }

  /**
   * Destroy cleanup timer (for graceful shutdown)
   */
  destroy() {
    if (this._cleanupTimer) {
      clearInterval(this._cleanupTimer);
    }
  }
}

module.exports = new ConversationMemory();
