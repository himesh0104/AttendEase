const { PrismaClient } = require('@prisma/client');

class DatabaseService {
  constructor() {
    console.log('Initializing DatabaseService...');
    this.prisma = new PrismaClient();
    console.log('PrismaClient initialized successfully');
  }

  async findUserByEmail(email) {
    console.log('Finding user by email:', email);
    try {
      // Check all user tables
      const student = await this.prisma.student.findUnique({ where: { email } });
      const faculty = await this.prisma.faculty.findUnique({ where: { email } });
      const admin = await this.prisma.admin.findUnique({ where: { email } });
      
      return student || faculty || admin;
    } catch (error) {
      console.error('Error finding user by email:', error);
      throw error;
    }
  }

  async createUser(userData) {
    console.log('Creating user with data:', { ...userData, password: '[REDACTED]' });
    try {
      let user;
      
      switch (userData.role) {
        case 'STUDENT':
          user = await this.prisma.student.create({
            data: {
              email: userData.email,
              password: userData.password,
              name: userData.name,

              rollNumber: userData.rollNumber,
              semester: userData.semester,
              batch: userData.batch
            }
          });
          break;
          
          case 'FACULTY':
            // Ensure facultyId is provided as it's required in the schema
            if (!userData.facultyId) {
              throw new Error('Faculty ID is required for faculty users');
            }
            user = await this.prisma.faculty.create({
              data: {
                email: userData.email,
                password: userData.password,
                name: userData.name,
                employeeId: userData.employeeId ? userData.employeeId : undefined,
                facultyId: String(userData.facultyId)
              }
            });
            break;
          
        case 'ADMIN':
          user = await this.prisma.admin.create({
            data: {
              email: userData.email,
              password: userData.password,
              name: userData.name
            }
          });
          break;
          
        default:
          throw new Error(`Invalid role: ${userData.role}`);
      }
      
      console.log('User created successfully with ID:', user.id);
      return user;
    } catch (error) {
      console.error('Error creating user:', error);
      throw error;
    }
  }

  async findUserById(id) {
    console.log('Finding user by ID:', id);
    try {
      // Check all user tables
      const student = await this.prisma.student.findUnique({ where: { id } });
      const faculty = await this.prisma.faculty.findUnique({ where: { id } });
      const admin = await this.prisma.admin.findUnique({ where: { id } });
      
      return student || faculty || admin;
    } catch (error) {
      console.error('Error finding user by ID:', error);
      throw error;
    }
  }
}

// Create a singleton instance
console.log('Creating DatabaseService singleton instance...');
const db = new DatabaseService();
console.log('DatabaseService singleton instance created');

module.exports = db; 