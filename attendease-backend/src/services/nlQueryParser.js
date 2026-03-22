/**
 * Natural Language Query Parser
 * 
 * Converts human language queries into structured
 * Prisma-compatible filter objects.
 * 
 * Examples:
 *   "Show students below 75%" → { threshold: 75, comparison: 'below' }
 *   "Attendance last 7 days"  → { timeRange: { days: 7 } }
 *   "Risky students in CS101" → { riskFilter: true, courseCode: 'CS101' }
 */

class NLQueryParser {
  constructor() {
    this.patterns = {
      threshold: [
        /(?:below|under|less than|beneath)\s+(\d+)%?/i,
        /(?:above|over|more than|greater than|exceeding)\s+(\d+)%?/i,
        /(?:at|exactly|equal to)\s+(\d+)%?/i,
        /(\d+)%?\s+(?:or below|or less|and below)/i,
        /(\d+)%?\s+(?:or above|or more|and above)/i,
      ],
      timeRange: [
        /(?:last|past)\s+(\d+)\s*(day|days|week|weeks|month|months)/i,
        /(?:this|current)\s+(week|month|semester)/i,
        /(?:today|yesterday)/i,
        /(?:since|from)\s+(\w+)/i,
      ],
      entity: [
        /(?:student|students)(?:\s+(?:in|of|from))?\s+(.+)/i,
        /(?:course|class|subject)\s+([A-Z]{2,}\d{2,}|\w+)/i,
        /(?:department|dept)\s+(\w+)/i,
      ],
      intent: [
        /(?:show|find|list|get|display)\s+(.*)/i,
        /(?:who|which|what)\s+(.*)/i,
        /(?:how many|count)\s+(.*)/i,
      ],
    };
  }

  /**
   * Parse a natural language query into a structured filter
   */
  parse(query) {
    const lower = query.toLowerCase().trim();
    
    const result = {
      original: query,
      filters: {},
      intent: this._detectIntent(lower),
      entities: this._extractEntities(lower),
      threshold: this._extractThreshold(lower),
      timeRange: this._extractTimeRange(lower),
      courseFilter: this._extractCourseFilter(lower),
      sortOrder: this._extractSortOrder(lower),
      limit: this._extractLimit(lower),
    };

    // Build Prisma-compatible where clause
    result.prismaFilter = this._buildPrismaFilter(result);

    return result;
  }

  /**
   * Detect the primary intent of the query
   */
  _detectIntent(query) {
    const intents = {
      risk_check: ['risk', 'risky', 'at risk', 'danger', 'debarr', 'critical'],
      attendance_view: ['attendance', 'present', 'absent', 'how many', 'my classes'],
      comparison: ['below', 'above', 'under', 'over', 'less than', 'more than', 'between'],
      trend: ['trend', 'pattern', 'improving', 'declining', 'change'],
      report: ['report', 'summary', 'export', 'generate'],
      list: ['show', 'list', 'find', 'display', 'get', 'who', 'which'],
      count: ['how many', 'count', 'total', 'number of'],
      search: ['search', 'look for', 'find'],
    };

    for (const [intent, keywords] of Object.entries(intents)) {
      if (keywords.some(k => query.includes(k))) {
        return intent;
      }
    }

    return 'general';
  }

  /**
   * Extract threshold values from query
   */
  _extractThreshold(query) {
    // "below 75%"
    let match = query.match(/(?:below|under|less than|beneath)\s+(\d+)%?/i);
    if (match) return { value: parseInt(match[1]), comparison: 'lt' };

    // "above 80%"
    match = query.match(/(?:above|over|more than|greater than|exceeding)\s+(\d+)%?/i);
    if (match) return { value: parseInt(match[1]), comparison: 'gt' };

    // "between 60% and 80%"
    match = query.match(/between\s+(\d+)%?\s+and\s+(\d+)%?/i);
    if (match) return { min: parseInt(match[1]), max: parseInt(match[2]), comparison: 'between' };

    // "at 75%"
    match = query.match(/(?:at|exactly|equal to)\s+(\d+)%?/i);
    if (match) return { value: parseInt(match[1]), comparison: 'eq' };

    // Just a number with %
    match = query.match(/(\d+)%/);
    if (match) {
      // Infer comparison from context
      if (query.includes('below') || query.includes('under') || query.includes('less')) {
        return { value: parseInt(match[1]), comparison: 'lt' };
      }
      return { value: parseInt(match[1]), comparison: 'lt' }; // Default to "below"
    }

    return null;
  }

  /**
   * Extract time range from query
   */
  _extractTimeRange(query) {
    // "last 7 days"
    let match = query.match(/(?:last|past)\s+(\d+)\s*(day|days|week|weeks|month|months)/i);
    if (match) {
      const num = parseInt(match[1]);
      const unit = match[2].toLowerCase().replace(/s$/, '');
      const multiplier = unit === 'day' ? 1 : unit === 'week' ? 7 : 30;
      const days = num * multiplier;
      return {
        from: new Date(Date.now() - days * 24 * 60 * 60 * 1000),
        days,
        label: `Last ${num} ${match[2]}`,
      };
    }

    // "this week"
    match = query.match(/(?:this|current)\s+(week|month|semester)/i);
    if (match) {
      const unit = match[1].toLowerCase();
      const now = new Date();
      let from;

      if (unit === 'week') {
        from = new Date(now);
        from.setDate(now.getDate() - now.getDay());
        from.setHours(0, 0, 0, 0);
      } else if (unit === 'month') {
        from = new Date(now.getFullYear(), now.getMonth(), 1);
      } else {
        from = new Date(now.getFullYear(), now.getMonth() - 4, 1);
      }

      return { from, label: `This ${unit}` };
    }

    // "today"
    if (query.includes('today')) {
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      return { from: today, days: 1, label: 'Today' };
    }

    // "yesterday"
    if (query.includes('yesterday')) {
      const yesterday = new Date(Date.now() - 24 * 60 * 60 * 1000);
      yesterday.setHours(0, 0, 0, 0);
      const todayStart = new Date();
      todayStart.setHours(0, 0, 0, 0);
      return { from: yesterday, to: todayStart, days: 1, label: 'Yesterday' };
    }

    return null;
  }

  /**
   * Extract entity references (courses, students)
   */
  _extractEntities(query) {
    const entities = { type: null, value: null };

    // Course code pattern (e.g., CS101, MATH200)
    const courseMatch = query.match(/\b([A-Z]{2,4}\d{2,4})\b/i);
    if (courseMatch) {
      entities.type = 'course';
      entities.value = courseMatch[1].toUpperCase();
    }

    // "students" reference
    if (query.includes('student') || query.includes('students')) {
      entities.targetType = 'students';
    }

    // "courses" reference 
    if (query.includes('course') || query.includes('courses') || query.includes('class')) {
      entities.targetType = entities.targetType || 'courses';
    }

    return entities;
  }

  /**
   * Extract course filter from query
   */
  _extractCourseFilter(query) {
    const match = query.match(/\b(?:in|for|of)\s+([A-Z]{2,4}\d{2,4})\b/i);
    if (match) return match[1].toUpperCase();

    // Try standalone course code
    const codeMatch = query.match(/\b([A-Z]{2,4}\d{2,4})\b/);
    if (codeMatch) return codeMatch[1];

    return null;
  }

  /**
   * Extract sort order
   */
  _extractSortOrder(query) {
    if (query.includes('lowest') || query.includes('worst') || query.includes('ascending')) {
      return 'asc';
    }
    if (query.includes('highest') || query.includes('best') || query.includes('descending')) {
      return 'desc';
    }
    if (query.includes('top')) return 'desc';
    if (query.includes('bottom')) return 'asc';
    return 'asc'; // Default: show worst first
  }

  /**
   * Extract result limit
   */
  _extractLimit(query) {
    const match = query.match(/(?:top|first|last|show)\s+(\d+)/i);
    if (match) return Math.min(parseInt(match[1]), 50);
    return 20; // Default limit
  }

  /**
   * Build a Prisma-compatible filter object from parsed data
   */
  _buildPrismaFilter(parsed) {
    const where = {};
    const dateFilter = {};

    // Time range filter
    if (parsed.timeRange) {
      dateFilter.gte = parsed.timeRange.from;
      if (parsed.timeRange.to) {
        dateFilter.lte = parsed.timeRange.to;
      }
      where.date = dateFilter;
    }

    // Course filter  
    if (parsed.courseFilter) {
      where.courses = { code: parsed.courseFilter };
    }

    return {
      where: Object.keys(where).length > 0 ? where : undefined,
      orderBy: { date: 'desc' },
      take: parsed.limit,
      // Threshold is applied post-query since it's a computed value
      postFilter: parsed.threshold ? {
        attendancePct: parsed.threshold,
      } : undefined,
    };
  }
}

module.exports = new NLQueryParser();
