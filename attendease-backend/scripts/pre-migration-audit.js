/**
 * Pre-Migration Data Audit Script
 * 
 * Run this BEFORE applying the unique constraint migration.
 * It checks for:
 *   1. Duplicate (student_id, qrSessionId) rows in attendance table
 *   2. Non-standard role values across all user tables
 * 
 * Usage: node scripts/pre-migration-audit.js
 */

require('dotenv').config();
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function auditDuplicateAttendance() {
  console.log('\n=== Auditing Duplicate Attendance Records ===\n');

  const duplicates = await prisma.$queryRaw`
    SELECT student_id, "qrSessionId", COUNT(*) as cnt
    FROM attendance
    WHERE "qrSessionId" IS NOT NULL
    GROUP BY student_id, "qrSessionId"
    HAVING COUNT(*) > 1
  `;

  if (duplicates.length === 0) {
    console.log('✅ No duplicate (student_id, qrSessionId) rows found. Safe to migrate.');
    return 0;
  }

  console.log(`⚠️  Found ${duplicates.length} duplicate groups:\n`);
  for (const dup of duplicates) {
    console.log(`  student_id=${dup.student_id}  qrSessionId=${dup.qrSessionId}  count=${dup.cnt}`);
  }

  console.log('\n🔧 Cleaning up: keeping earliest record per (student_id, qrSessionId)...\n');

  let totalDeleted = 0;
  for (const dup of duplicates) {
    // Find all records for this duplicate group, ordered by created_at ascending
    const records = await prisma.attendance.findMany({
      where: {
        student_id: dup.student_id,
        qrSessionId: dup.qrSessionId,
      },
      orderBy: { created_at: 'asc' },
    });

    // Keep the first (earliest), delete the rest
    const idsToDelete = records.slice(1).map(r => r.id);
    if (idsToDelete.length > 0) {
      const result = await prisma.attendance.deleteMany({
        where: { id: { in: idsToDelete } },
      });
      totalDeleted += result.count;
      console.log(`  Deleted ${result.count} duplicate(s) for student=${dup.student_id}, session=${dup.qrSessionId}`);
    }
  }

  console.log(`\n✅ Cleaned up ${totalDeleted} duplicate records total.`);
  return totalDeleted;
}

async function auditRoleValues() {
  console.log('\n=== Auditing Role Values ===\n');

  const studentRoles = await prisma.$queryRaw`SELECT DISTINCT role FROM students`;
  const facultyRoles = await prisma.$queryRaw`SELECT DISTINCT role FROM faculty`;
  const adminRoles = await prisma.$queryRaw`SELECT DISTINCT role FROM admins`;

  const allRoles = [
    ...studentRoles.map(r => ({ table: 'students', role: r.role })),
    ...facultyRoles.map(r => ({ table: 'faculty', role: r.role })),
    ...adminRoles.map(r => ({ table: 'admins', role: r.role })),
  ];

  const validRoles = ['STUDENT', 'FACULTY', 'ADMIN'];
  const invalidRoles = allRoles.filter(r => !validRoles.includes(r.role));

  if (invalidRoles.length === 0) {
    console.log('✅ All role values are valid (STUDENT, FACULTY, ADMIN). Safe to migrate to enum.');
  } else {
    console.log('⚠️  Found non-standard role values:');
    for (const r of invalidRoles) {
      console.log(`  Table: ${r.table}, Role: "${r.role}"`);
    }
    console.log('\n🔧 Fix these before running the enum migration.');
  }

  console.log('\nRole distribution:');
  for (const r of allRoles) {
    console.log(`  ${r.table}: "${r.role}"`);
  }

  return invalidRoles.length;
}

async function main() {
  console.log('╔══════════════════════════════════════════╗');
  console.log('║   AttendEase Pre-Migration Data Audit    ║');
  console.log('╚══════════════════════════════════════════╝');

  try {
    const duplicatesFixed = await auditDuplicateAttendance();
    const invalidRoles = await auditRoleValues();

    console.log('\n=== Summary ===');
    console.log(`  Duplicate attendance records cleaned: ${duplicatesFixed}`);
    console.log(`  Invalid role values found: ${invalidRoles}`);

    if (invalidRoles > 0) {
      console.log('\n❌ Fix invalid role values before running enum migration.');
      process.exit(1);
    }

    console.log('\n✅ All checks passed. Safe to run migrations.');
  } catch (error) {
    console.error('\n❌ Audit failed:', error.message);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

main();
