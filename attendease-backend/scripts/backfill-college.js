const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  try {
    console.log('Starting college backfill script...');

    // 1. Create a default college if none exists
    let defaultCollege = await prisma.college.findFirst();
    if (!defaultCollege) {
      defaultCollege = await prisma.college.create({
        data: {
          name: 'Default College',
          address: 'Main Campus',
          contact: 'contact@example.edu'
        }
      });
      console.log(`Created default college: ${defaultCollege.id}`);
    } else {
      console.log(`Using existing college: ${defaultCollege.id}`);
    }

    // 2. Backfill Departments
    const deptResult = await prisma.department.updateMany({
      where: { collegeId: null },
      data: { collegeId: defaultCollege.id }
    });
    console.log(`Updated ${deptResult.count} departments`);

    // 3. Backfill Students
    const studentResult = await prisma.student.updateMany({
      where: { collegeId: null },
      data: { collegeId: defaultCollege.id }
    });
    console.log(`Updated ${studentResult.count} students`);

    // 4. Backfill Faculty
    const facultyResult = await prisma.faculty.updateMany({
      where: { collegeId: null },
      data: { collegeId: defaultCollege.id }
    });
    console.log(`Updated ${facultyResult.count} faculty members`);

    // 5. Backfill Admins
    const adminResult = await prisma.admin.updateMany({
      where: { collegeId: null },
      data: { collegeId: defaultCollege.id }
    });
    console.log(`Updated ${adminResult.count} admins`);

    console.log('Backfill completed successfully!');
  } catch (error) {
    console.error('Error during backfill:', error);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

main();
