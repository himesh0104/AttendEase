const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function dedupe() {
  const records = await prisma.attendance.findMany();
  const seen = new Set();
  const toDelete = [];

  for (const r of records) {
    if (r.qrSessionId) {
      const key = `${r.student_id}-${r.qrSessionId}`;
      if (seen.has(key)) {
        toDelete.push(r.id);
      } else {
        seen.add(key);
      }
    }
  }

  if (toDelete.length > 0) {
    await prisma.attendance.deleteMany({
      where: { id: { in: toDelete } }
    });
    console.log(`Deleted ${toDelete.length} duplicate attendance records.`);
  } else {
    console.log('No duplicates found.');
  }
}

dedupe().finally(() => prisma.$disconnect());
