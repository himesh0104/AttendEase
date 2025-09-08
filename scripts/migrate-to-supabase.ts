import { PrismaClient } from '@prisma/client'
import { createClient } from '@supabase/supabase-js'
import * as dotenv from 'dotenv'
import { fileURLToPath } from 'url'
import { dirname, join } from 'path'

const __filename = fileURLToPath(import.meta.url)
const __dirname = dirname(__filename)

dotenv.config({ path: join(__dirname, '..', '.env') })

console.log('SUPABASE_URL:', process.env.SUPABASE_URL)
console.log('SUPABASE_ANON_KEY:', process.env.SUPABASE_ANON_KEY)

const prisma = new PrismaClient()
const supabase = createClient(
  process.env.SUPABASE_URL!,
  process.env.SUPABASE_ANON_KEY!
)

async function migrateData() {
  try {
    console.log('Starting data migration...')

    // Migrate Students
    console.log('Migrating students...')
    const students = await prisma.student.findMany()
    for (const student of students) {
      const { error } = await supabase
        .from('students')
        .insert({
          id: student.id,
          email: student.email,
          password: student.password,
          name: student.name,
          date_of_birth: student.dateOfBirth,
          gender: student.gender,
          phone_number: student.phoneNumber,
          address: student.address,
          profile_image: student.profileImage,
          blood_group: student.bloodGroup,
          emergency_contact: student.emergencyContact,
          emergency_phone: student.emergencyPhone,
          department: student.department,
          roll_number: student.rollNumber,
          semester: student.semester,
          batch: student.batch,
          enrollment_number: student.enrollmentNumber,
          admission_year: student.admissionYear,
          current_cgpa: student.currentCGPA,
          total_credits: student.totalCredits,
          program: student.program,
          specialization: student.specialization,
          section: student.section,
          status: student.status,
          created_at: student.createdAt,
          updated_at: student.updatedAt,
          role: student.role
        })
      if (error) console.error('Error migrating student:', error)
    }

    // Migrate Faculty
    console.log('Migrating faculty...')
    const faculty = await prisma.faculty.findMany()
    for (const member of faculty) {
      const { error } = await supabase
        .from('faculty')
        .insert({
          id: member.id,
          email: member.email,
          password: member.password,
          name: member.name,
          department: member.department,
          created_at: member.createdAt,
          updated_at: member.updatedAt,
          role: member.role
        })
      if (error) console.error('Error migrating faculty:', error)
    }

    // Migrate Admins
    console.log('Migrating admins...')
    const admins = await prisma.admin.findMany()
    for (const admin of admins) {
      const { error } = await supabase
        .from('admins')
        .insert({
          id: admin.id,
          email: admin.email,
          password: admin.password,
          name: admin.name,
          created_at: admin.createdAt,
          updated_at: admin.updatedAt,
          role: admin.role
        })
      if (error) console.error('Error migrating admin:', error)
    }

    // Migrate Courses
    console.log('Migrating courses...')
    const courses = await prisma.course.findMany()
    for (const course of courses) {
      const { error } = await supabase
        .from('courses')
        .insert({
          id: course.id,
          name: course.name,
          code: course.code,
          department: course.department,
          semester: course.semester,
          created_at: course.createdAt,
          updated_at: course.updatedAt,
          faculty_id: course.facultyId
        })
      if (error) console.error('Error migrating course:', error)
    }

    // Migrate Course-Student Relationships
    console.log('Migrating course-student relationships...')
    for (const course of courses) {
      const students = await prisma.student.findMany({
        where: {
          courses: {
            some: {
              id: course.id
            }
          }
        }
      })
      
      for (const student of students) {
        const { error } = await supabase
          .from('course_student')
          .insert({
            course_id: course.id,
            student_id: student.id
          })
        if (error) console.error('Error migrating course-student relationship:', error)
      }
    }

    // Migrate Attendance
    console.log('Migrating attendance records...')
    const attendance = await prisma.attendance.findMany()
    for (const record of attendance) {
      const { error } = await supabase
        .from('attendance')
        .insert({
          id: record.id,
          date: record.date,
          status: record.status,
          created_at: record.createdAt,
          updated_at: record.updatedAt,
          student_id: record.studentId,
          course_id: record.courseId
        })
      if (error) console.error('Error migrating attendance record:', error)
    }

    console.log('Data migration completed!')
  } catch (error) {
    console.error('Error during migration:', error)
  } finally {
    await prisma.$disconnect()
  }
}

migrateData() 