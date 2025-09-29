const jwt = require('jsonwebtoken');
const prisma = require('../lib/prisma');

const authMiddleware = async (req, res, next) => {
  try {
    // Get token from header
    const authHeader = req.header('Authorization');
    
    if (!authHeader) {
      return res.status(401).json({
        success: false,
        message: 'No token provided, authorization denied'
      });
    }

    // Check if token starts with 'Bearer '
    const token = authHeader.startsWith('Bearer ') 
      ? authHeader.slice(7) 
      : authHeader;

    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'No token provided, authorization denied'
      });
    }

    // Verify token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    
    // Add basic user info to request object
    req.user = {
      id: decoded.id,
      email: decoded.email,
      role: decoded.role
    };

    // Fetch and attach full user profile based on role
    try {
      if (decoded.role === 'STUDENT') {
        const student = await prisma.student.findUnique({
          where: { id: decoded.id },
          include: {
            courses: {
              include: {
                faculty: {
                  select: {
                    id: true,
                    name: true,
                    email: true
                  }
                }
              }
            }
          }
        });
        // Attach extended profile if found; otherwise attach minimal fallback
        req.user.student = student || { id: decoded.id };
      } else if (decoded.role === 'FACULTY') {
        const faculty = await prisma.faculty.findUnique({
          where: { id: decoded.id },
          include: {
            courses: true
          }
        });
        req.user.faculty = faculty || { id: decoded.id };
      } else if (decoded.role === 'ADMIN') {
        const admin = await prisma.admin.findUnique({
          where: { id: decoded.id }
        });
        req.user.admin = admin || { id: decoded.id };
      }
    } catch (dbError) {
      console.error('Database error in auth middleware:', dbError);
      // As a fallback, attach minimal role object so downstream routes can use req.user.<role>.id
      if (decoded.role === 'STUDENT' && !req.user.student) {
        req.user.student = { id: decoded.id };
      } else if (decoded.role === 'FACULTY' && !req.user.faculty) {
        req.user.faculty = { id: decoded.id };
      } else if (decoded.role === 'ADMIN' && !req.user.admin) {
        req.user.admin = { id: decoded.id };
      }
    }

    next();
  } catch (error) {
    console.error('Auth middleware error:', error);
    
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({
        success: false,
        message: 'Token expired'
      });
    }
    
    if (error.name === 'JsonWebTokenError') {
      return res.status(401).json({
        success: false,
        message: 'Invalid token'
      });
    }

    res.status(500).json({
      success: false,
      message: 'Server error in authentication'
    });
  }
};

module.exports = authMiddleware;
