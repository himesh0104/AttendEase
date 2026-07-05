const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
async function main() {
  const college = await prisma.college.upsert({
    where: { code: 'DEFAULT' },
    update: {},
    create: { name: 'Default College', code: 'DEFAULT', university: 'SPPU' }
  });
  await prisma.department.updateMany({ where: { collegeId: null }, data: { collegeId: college.id } });
  console.log('Backfill complete. Default college id:', college.id);
}
main().finally(() => prisma.$disconnect());
