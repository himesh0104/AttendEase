const { z } = require('zod');

const loginSchema = z.object({
  body: z.object({
    email: z.string().email('Invalid email address'),
    password: z.string().min(6, 'Password must be at least 6 characters'),
    role: z.enum(['STUDENT', 'FACULTY', 'ADMIN']),
  })
});

const registerStudentSchema = z.object({
  body: z.object({
    name: z.string().min(2, 'Name must be at least 2 characters'),
    email: z.string().email('Invalid email address'),
    password: z.string().min(6, 'Password must be at least 6 characters'),
    rollNumber: z.string().min(1, 'Roll number is required'),
    departmentId: z.string().uuid('Invalid department ID').optional(),
    batchId: z.string().uuid('Invalid batch ID').optional(),
  })
});

const changePasswordSchema = z.object({
  body: z.object({
    currentPassword: z.string().min(1, 'Current password is required'),
    newPassword: z.string().min(6, 'New password must be at least 6 characters'),
  })
});

module.exports = {
  loginSchema,
  registerStudentSchema,
  changePasswordSchema,
};
