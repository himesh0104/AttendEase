/**
 * Zod Validation Middleware
 * 
 * Validates request body/query/params using Zod schemas.
 * Returns clean, consistent error messages.
 */

const { z } = require('zod');

/**
 * Create validation middleware from a Zod schema
 * @param {z.ZodSchema} schema - Zod schema to validate against
 * @param {'body' | 'query' | 'params'} source - Request property to validate
 */
function validate(schema, source = 'body') {
  return (req, res, next) => {
    try {
      const data = req[source];
      const result = schema.safeParse(data);

      if (!result.success) {
        const errors = result.error.issues.map(issue => ({
          field: issue.path.join('.'),
          message: issue.message,
        }));

        return res.status(422).json({
          success: false,
          message: 'Validation failed',
          errors,
        });
      }

      // Replace with parsed (and transformed) data
      req[source] = result.data;
      next();
    } catch (error) {
      console.error('[Validator] Error:', error);
      return res.status(500).json({ success: false, message: 'Validation error' });
    }
  };
}

// ─── Auth Schemas ──────────────────────────────────────────

const loginSchema = z.object({
  email: z.string().email('Invalid email address').trim().toLowerCase(),
  password: z.string().min(1, 'Password is required'),
  role: z.enum(['STUDENT', 'FACULTY', 'ADMIN']).optional(),
});

const signupSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters').max(100).trim(),
  email: z.string().email('Invalid email address').trim().toLowerCase(),
  password: z.string().min(6, 'Password must be at least 6 characters').max(128),
  role: z.enum(['STUDENT', 'FACULTY']).default('STUDENT'),
  inviteCode: z.string().optional(),
  department: z.string().optional(),
  rollNumber: z.string().optional(),
  facultyId: z.string().optional(),
});

// ─── AI Schemas ───────────────────────────────────────────

const chatSchema = z.object({
  message: z.string().min(1, 'Message is required').max(1000, 'Message too long').trim(),
});

const simulateSchema = z.object({
  classesToAttend: z.number().int().min(0).max(100),
  totalUpcoming: z.number().int().min(0).max(100).optional(),
  courseId: z.string().uuid().optional().nullable(),
});

const searchSchema = z.object({
  query: z.string().min(1, 'Search query is required').max(500).trim(),
});

const reportSchema = z.object({
  type: z.enum(['weekly', 'monthly', 'semester']).default('weekly'),
});

const classesNeededSchema = z.object({
  targetPct: z.number().min(1).max(100).default(75),
  courseId: z.string().uuid().optional().nullable(),
});

// ─── Attendance Schemas ───────────────────────────────────

const markAttendanceSchema = z.object({
  sessionId: z.string().uuid('Invalid session ID'),
  studentId: z.string().uuid('Invalid student ID').optional(),
});

const submitLeaveRequestSchema = z.object({
  reason: z.string().min(5, 'Reason must be at least 5 characters'),
  courseId: z.string().uuid('Invalid course ID'),
  startDate: z.string().refine((date) => !isNaN(Date.parse(date)), { message: 'Invalid start date' }),
  endDate: z.string().refine((date) => !isNaN(Date.parse(date)), { message: 'Invalid end date' }),
});

const createCourseSchema = z.object({
  name: z.string().min(1, 'Course name is required'),
  code: z.string().min(1, 'Course code is required'),
  semester: z.number().int().min(1),
});

const createAnnouncementSchema = z.object({
  title: z.string().min(1, 'Title is required'),
  message: z.string().min(1, 'Message is required'),
  classId: z.string().uuid('Invalid class ID').or(z.string().min(1)),
});

// ─── Export middleware and schemas ─────────────────────────

module.exports = {
  validate,
  schemas: {
    login: loginSchema,
    signup: signupSchema,
    chat: chatSchema,
    simulate: simulateSchema,
    search: searchSchema,
    report: reportSchema,
    classesNeeded: classesNeededSchema,
    markAttendance: markAttendanceSchema,
    submitLeaveRequest: submitLeaveRequestSchema,
    createCourse: createCourseSchema,
    createAnnouncement: createAnnouncementSchema,
  },
};
