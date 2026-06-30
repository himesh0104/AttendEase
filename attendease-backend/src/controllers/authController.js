const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('../services/db');
const prisma = require('../lib/prisma');

const authController = {
  signup: async (req, res) => {
    try {
      console.log('Signup request received:', req.body);
      const { name, email, password, role, rollNumber, semester, batch, employeeId, facultyId } = req.body;

      // Check if user with this email already exists
      console.log('Checking for existing user with email:', email);
      const existingUser = await db.findUserByEmail(email);
      if (existingUser) {
        console.log('User already exists with email:', email);
        return res.status(400).json({
          success: false,
          message: 'User with this email already exists'
        });
      }

      // Hash password
      console.log('Hashing password for user:', email);
      const hashedPassword = await bcrypt.hash(password, 10);

      try {
        console.log('Creating new user with data:', {
          email,
          name,
          role,
          rollNumber,
          semester,
          batch,
          employeeId,
          facultyId
        });

        const newUser = await db.createUser({
          email,
          password: hashedPassword,
          name,
          role,

          rollNumber: role === 'STUDENT' ? rollNumber : null,
          semester: role === 'STUDENT' ? (semester ? parseInt(semester) : null) : null,
          batch: role === 'STUDENT' ? batch : null,
          employeeId: role === 'FACULTY' ? employeeId : null,
          facultyId: role === 'FACULTY' ? facultyId : null,
        });

        console.log('User created successfully:', newUser.id);

        // Generate JWT token
        const token = jwt.sign(
          { 
            id: newUser.id, 
            email: newUser.email,
            role: newUser.role
          },
          process.env.JWT_SECRET,
          { expiresIn: '24h' }
        );

        // Dual JWT Strategy: Cookie for Web, JSON body for Mobile
        const isWebClient = req.headers['x-client-type'] === 'web';
        if (isWebClient) {
          res.cookie('token', token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'strict',
            maxAge: 24 * 60 * 60 * 1000 // 24 hours
          });
        }

        res.status(201).json({
          success: true,
          message: 'User created successfully',
          data: {
            id: newUser.id,
            name: newUser.name,
            email: newUser.email,
            role: newUser.role,
            ...(newUser.role === 'STUDENT' && { 
              department: newUser.department,
              rollNumber: newUser.rollNumber,
              semester: newUser.semester,
              batch: newUser.batch,
            }),
            ...(newUser.role === 'FACULTY' && { 
              department: newUser.department,
              employeeId: newUser.employeeId
            })
          },
          ...(isWebClient ? {} : { token })
        });
      } catch (dbError) {
        console.error('Database error during user creation:', dbError);
        return res.status(500).json({
          success: false,
          message: 'Error creating user in database',
          error: dbError.message
        });
      }
    } catch (error) {
      console.error('Signup error:', error);
      res.status(500).json({
        success: false,
        message: 'Error creating user',
        error: error.message
      });
    }
  },

  login: async (req, res) => {
    try {
      const { email, password } = req.body;

      // Find user by email
      const user = await db.findUserByEmail(email);
      if (!user) {
        return res.status(401).json({
          success: false,
          message: 'Invalid email or password'
        });
      }

      // Verify password
      // Guard against users with missing/invalid password hashes to avoid 500s
      if (!user.password || typeof user.password !== 'string' || user.password.length === 0) {
        return res.status(401).json({
          success: false,
          message: 'Invalid email or password'
        });
      }

      let isValidPassword = false;
      try {
        isValidPassword = await bcrypt.compare(password, user.password);
      } catch (cmpErr) {
        // If bcrypt throws (e.g., malformed hash), do not leak details
        return res.status(401).json({
          success: false,
          message: 'Invalid email or password'
        });
      }
      if (!isValidPassword) {
        return res.status(401).json({
          success: false,
          message: 'Invalid email or password'
        });
      }

      // Generate JWT token
      const token = jwt.sign(
        { 
          id: user.id, 
          email: user.email,
          role: user.role
        },
        process.env.JWT_SECRET,
        { expiresIn: '24h' }
      );

      // Dual JWT Strategy: Cookie for Web, JSON body for Mobile
      const isWebClient = req.headers['x-client-type'] === 'web';
      if (isWebClient) {
        res.cookie('token', token, {
          httpOnly: true,
          secure: process.env.NODE_ENV === 'production',
          sameSite: 'strict',
          maxAge: 24 * 60 * 60 * 1000 // 24 hours
        });
      }

      res.json({
        success: true,
        message: 'Login successful',
        data: {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role,
          ...(user.role === 'STUDENT' && {
            department: user.department,
            rollNumber: user.rollNumber,
            semester: user.semester,
            batch: user.batch,
          }),
          ...(user.role === 'FACULTY' && { 
            department: user.department,
            employeeId: user.employeeId
          })
        },
        ...(isWebClient ? {} : { token })
      });
    } catch (error) {
      console.error('Login error:', error);
      res.status(500).json({
        success: false,
        message: 'Error during login',
        error: process.env.NODE_ENV === 'development' ? error.message : undefined
      });
    }
  },

  getCurrentUser: async (req, res) => {
    try {
      if (!req.user || !req.user.id) {
        return res.status(401).json({
          success: false,
          message: 'User not authenticated'
        });
      }

      let user = null;
      if (req.user.role === 'STUDENT') {
        user = await prisma.student.findUnique({ where: { id: req.user.id } });
      } else if (req.user.role === 'FACULTY') {
        user = await prisma.faculty.findUnique({ where: { id: req.user.id } });
      } else if (req.user.role === 'ADMIN') {
        user = await prisma.admin.findUnique({ where: { id: req.user.id } });
      }
      
      if (!user) {
        return res.status(404).json({
          success: false,
          message: 'User not found'
        });
      }

      let data = {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role
      };
      if (req.user.role === 'STUDENT') {
        data = {
          ...data,
          department: user.department,
          rollNumber: user.rollNumber,
          semester: user.semester,
          batch: user.batch,
        };
      } else if (req.user.role === 'FACULTY') {
        data = {
          ...data,
          department: user.department,
          employeeId: user.employeeId
        };
      }

      res.json({
        success: true,
        data
      });
    } catch (error) {
      console.error('Get current user error:', error);
      res.status(500).json({
        success: false,
        message: 'Error fetching user data',
        error: process.env.NODE_ENV === 'development' ? error.message : undefined
      });
    }
  }
};

module.exports = authController; 