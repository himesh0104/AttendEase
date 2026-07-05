const { z } = require('zod');

const scanSchema = z.object({
  qrData: z.string().min(10, "Invalid QR Code"),
  courseId: z.string().uuid("Invalid course ID"),
  timestamp: z.number().int().optional(),
  sig: z.string().min(10, "Missing signature"),
  exp: z.string().min(5, "Missing expiry")
});

const qrSessionCreationSchema = z.object({
  classId: z.string().uuid("Invalid class ID"),
  duration: z.number().min(5, "Duration must be at least 5 minutes").max(60, "Duration cannot exceed 60 minutes")
});

const prnSchema = z.object({
  prn: z.string().regex(/^[0-9]{10,12}$/, "Invalid SPPU PRN format")
});

const leaveRequestSchema = z.object({
  courseId: z.string().uuid("Invalid course ID"),
  startDate: z.string().datetime(),
  endDate: z.string().datetime(),
  reason: z.string().min(10, "Reason must be at least 10 characters"),
  type: z.enum(['medical', 'sports', 'personal', 'other'])
}).refine(data => new Date(data.startDate) <= new Date(data.endDate), {
  message: "Start date must be before or equal to end date",
  path: ["startDate"]
}).refine(data => {
  const start = new Date(data.startDate);
  const end = new Date(data.endDate);
  const diffDays = (end - start) / (1000 * 60 * 60 * 24);
  return diffDays <= 30;
}, {
  message: "Leave duration cannot exceed 30 days",
  path: ["endDate"]
});

module.exports = {
  scanSchema,
  qrSessionCreationSchema,
  prnSchema,
  leaveRequestSchema
};
