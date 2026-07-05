/**
 * AI Orchestrator Unit Tests
 *
 * Tests for the core AI orchestrator, conversation memory,
 * simulator engine, and NL query parser.
 */

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';

// Mock prisma before requiring modules
vi.mock('../src/lib/prisma', () => ({
  attendance: {
    findMany: vi.fn(),
  },
  course: {
    findMany: vi.fn(),
  },
}));

const conversationMemory = require('../src/services/conversationMemory');
const nlQueryParser = require('../src/services/nlQueryParser');

describe('ConversationMemory', () => {
  afterEach(() => {
    vi.clearAllMocks();
  });

  beforeEach(() => {
    conversationMemory.sessions.clear();
  });

  it('should create a new session for a user', () => {
    const session = conversationMemory.getSession('user1');
    expect(session).toBeDefined();
    expect(session.messages).toEqual([]);
    expect(session.messageCount).toBe(0);
  });

  it('should add messages to session', () => {
    conversationMemory.addMessage('user1', 'user', 'Hello');
    conversationMemory.addMessage('user1', 'assistant', 'Hi there!');

    const history = conversationMemory.getHistory('user1');
    expect(history).toHaveLength(2);
    expect(history[0].role).toBe('user');
    expect(history[0].content).toBe('Hello');
    expect(history[1].role).toBe('assistant');
  });

  it('should trim messages beyond MAX_MESSAGES', () => {
    for (let i = 0; i < 25; i++) {
      conversationMemory.addMessage('user1', 'user', `Message ${i}`);
    }

    const session = conversationMemory.getSession('user1');
    expect(session.messages.length).toBeLessThanOrEqual(conversationMemory.MAX_MESSAGES);
    expect(session.messageCount).toBe(25);
  });

  it('should store and retrieve context', () => {
    conversationMemory.setContext('user1', 'lastCourse', 'CS101');
    const value = conversationMemory.getContext('user1', 'lastCourse');
    expect(value).toBe('CS101');
  });

  it('should return null for missing context', () => {
    const value = conversationMemory.getContext('user1', 'nonexistent');
    expect(value).toBeNull();
  });

  it('should build context summary', () => {
    conversationMemory.addMessage('user1', 'user', 'Will I be debarred?');
    const summary = conversationMemory.buildContextSummary('user1');

    expect(summary.hasHistory).toBe(true);
    expect(summary.messageCount).toBe(1);
    expect(summary.recentTopics).toContain('risk');
  });

  it('should generate personalized greeting', () => {
    // New user
    let greeting = conversationMemory.getPersonalizedGreeting('newUser');
    expect(greeting).toContain('AttendEase AI Copilot');

    // Returning user with many messages
    for (let i = 0; i < 15; i++) {
      conversationMemory.addMessage('returnUser', 'user', `Message ${i}`);
    }
    greeting = conversationMemory.getPersonalizedGreeting('returnUser');
    expect(greeting).toContain('Welcome back');
  });

  it('should clear session', () => {
    conversationMemory.addMessage('user1', 'user', 'Hello');
    conversationMemory.clearSession('user1');

    const stats = conversationMemory.getSessionStats('user1');
    expect(stats.active).toBe(false);
  });

  it('should return session stats', () => {
    conversationMemory.addMessage('user1', 'user', 'Hello');
    conversationMemory.addMessage('user1', 'assistant', 'Hi');

    const stats = conversationMemory.getSessionStats('user1');
    expect(stats.active).toBe(true);
    expect(stats.messageCount).toBe(2);
    expect(stats.historyLength).toBe(2);
  });

  it('should cleanup expired sessions', () => {
    conversationMemory.addMessage('user1', 'user', 'Hello');
    const session = conversationMemory.getSession('user1');
    // Artificially expire the session
    session.lastActivity = Date.now() - 60 * 60 * 1000;

    conversationMemory.cleanup();

    const stats = conversationMemory.getSessionStats('user1');
    expect(stats.active).toBe(false);
  });
});

describe('NLQueryParser', () => {
  it('should parse threshold queries with "below"', () => {
    const result = nlQueryParser.parse('Show students below 75%');
    expect(result.threshold).toBeDefined();
    expect(result.threshold.value).toBe(75);
    expect(result.threshold.comparison).toBe('lt');
  });

  it('should parse threshold queries with "above"', () => {
    const result = nlQueryParser.parse('Students above 85%');
    expect(result.threshold).toBeDefined();
    expect(result.threshold.value).toBe(85);
    expect(result.threshold.comparison).toBe('gt');
  });

  it('should parse between queries', () => {
    const result = nlQueryParser.parse('Students between 60% and 80%');
    expect(result.threshold).toBeDefined();
    expect(result.threshold.min).toBe(60);
    expect(result.threshold.max).toBe(80);
    expect(result.threshold.comparison).toBe('between');
  });

  it('should extract time ranges', () => {
    const result = nlQueryParser.parse('Attendance last 7 days');
    expect(result.timeRange).toBeDefined();
    expect(result.timeRange.days).toBe(7);
    expect(result.timeRange.from).toBeInstanceOf(Date);
  });

  it('should extract course codes', () => {
    const result = nlQueryParser.parse('Show students in CS101');
    expect(result.courseFilter).toBe('CS101');
  });

  it('should detect risk intent', () => {
    const result = nlQueryParser.parse('Show at risk students');
    expect(result.intent).toBe('risk_check');
  });

  it('should detect attendance intent', () => {
    const result = nlQueryParser.parse('Show my attendance');
    expect(result.intent).toBe('attendance_view');
  });

  it('should detect comparison intent', () => {
    const result = nlQueryParser.parse('Students below 75%');
    expect(result.intent).toBe('comparison');
  });

  it('should extract sort order', () => {
    const result1 = nlQueryParser.parse('Show lowest attendance');
    expect(result1.sortOrder).toBe('asc');

    const result2 = nlQueryParser.parse('Show highest attendance');
    expect(result2.sortOrder).toBe('desc');
  });

  it('should extract result limits', () => {
    const result = nlQueryParser.parse('Show top 10 students');
    expect(result.limit).toBe(10);
  });

  it('should handle "this week" time range', () => {
    const result = nlQueryParser.parse('Attendance this week');
    expect(result.timeRange).toBeDefined();
    expect(result.timeRange.label).toBe('This week');
    expect(result.timeRange.from).toBeInstanceOf(Date);
  });

  it('should handle "today" time range', () => {
    const result = nlQueryParser.parse('Attendance today');
    expect(result.timeRange).toBeDefined();
    expect(result.timeRange.label).toBe('Today');
    expect(result.timeRange.days).toBe(1);
  });

  it('should build Prisma filter', () => {
    const result = nlQueryParser.parse('Students below 75% in CS101 last 7 days');
    expect(result.prismaFilter).toBeDefined();
    expect(result.prismaFilter.where).toBeDefined();
    expect(result.prismaFilter.postFilter).toBeDefined();
  });
});
