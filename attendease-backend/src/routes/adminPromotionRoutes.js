const express = require('express');
const router = express.Router();
const { PrismaClient } = require('@prisma/client');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcrypt');

const prisma = new PrismaClient();

// Middleware to verify admin token
const verifyAdmin = async (req, res, next) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];
    if (!token) {
      return res.status(401).json({ success: false, message: 'No token provided' });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const admin = await prisma.admin.findUnique({
      where: { id: decoded.userId }
    });

    if (!admin) {
      return res.status(403).json({ success: false, message: 'Admin access required' });
    }

    req.adminId = admin.id;
    next();
  } catch (error) {
    return res.status(401).json({ success: false, message: 'Invalid token' });
  }
};

// Get all users eligible for promotion (students and faculty only)
router.get('/eligible-users', verifyAdmin, async (req, res) => {
  try {
    const students = await prisma.student.findMany({
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        created_at: true
      }
    });

    const faculty = await prisma.faculty.findMany({
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        created_at: true,
        facultyId: true
      }
    });

    const eligibleUsers = [
      ...students.map(user => ({ ...user, userType: 'STUDENT' })),
      ...faculty.map(user => ({ ...user, userType: 'FACULTY' }))
    ];

    res.json({
      success: true,
      users: eligibleUsers
    });
  } catch (error) {
    console.error('Error fetching eligible users:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch eligible users'
    });
  }
});

// Promote user to admin
router.post('/promote-to-admin', verifyAdmin, async (req, res) => {
  try {
    const { userId, userType, adminPassword } = req.body;

    if (!userId || !userType || !adminPassword) {
      return res.status(400).json({
        success: false,
        message: 'User ID, user type, and admin password are required'
      });
    }

    // Verify admin password for security
    const admin = await prisma.admin.findUnique({
      where: { id: req.adminId }
    });

    const isValidPassword = await bcrypt.compare(adminPassword, admin.password);
    if (!isValidPassword) {
      return res.status(403).json({
        success: false,
        message: 'Invalid admin password'
      });
    }

    // Get user details based on type
    let user;
    if (userType === 'STUDENT') {
      user = await prisma.student.findUnique({
        where: { id: userId }
      });
    } else if (userType === 'FACULTY') {
      user = await prisma.faculty.findUnique({
        where: { id: userId }
      });
    }

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Check if admin with this email already exists
    const existingAdmin = await prisma.admin.findUnique({
      where: { email: user.email }
    });

    if (existingAdmin) {
      return res.status(400).json({
        success: false,
        message: 'User is already an admin'
      });
    }

    // Create admin account with same credentials
    const newAdmin = await prisma.admin.create({
      data: {
        email: user.email,
        password: user.password, // Use existing hashed password
        name: user.name,
        role: 'ADMIN',
        promoted_by: req.adminId,
        promoted_at: new Date()
      }
    });

    // Log the promotion activity
    await prisma.adminActivity.create({
      data: {
        admin_id: req.adminId,
        action: 'USER_PROMOTED_TO_ADMIN',
        details: {
          promoted_user_id: userId,
          promoted_user_email: user.email,
          promoted_user_name: user.name,
          original_role: userType
        },
        timestamp: new Date()
      }
    });

    res.json({
      success: true,
      message: `${user.name} has been successfully promoted to admin`,
      admin: {
        id: newAdmin.id,
        name: newAdmin.name,
        email: newAdmin.email,
        promoted_at: newAdmin.promoted_at
      }
    });

  } catch (error) {
    console.error('Error promoting user to admin:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to promote user to admin'
    });
  }
});

// Get admin promotion history
router.get('/promotion-history', verifyAdmin, async (req, res) => {
  try {
    const activities = await prisma.adminActivity.findMany({
      where: {
        action: 'USER_PROMOTED_TO_ADMIN'
      },
      include: {
        admin: {
          select: {
            name: true,
            email: true
          }
        }
      },
      orderBy: {
        timestamp: 'desc'
      }
    });

    res.json({
      success: true,
      promotions: activities
    });
  } catch (error) {
    console.error('Error fetching promotion history:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch promotion history'
    });
  }
});

// Revoke admin privileges (demote back to original role)
router.post('/revoke-admin', verifyAdmin, async (req, res) => {
  try {
    const { adminId, adminPassword } = req.body;

    if (!adminId || !adminPassword) {
      return res.status(400).json({
        success: false,
        message: 'Admin ID and password are required'
      });
    }

    // Verify admin password
    const requestingAdmin = await prisma.admin.findUnique({
      where: { id: req.adminId }
    });

    const isValidPassword = await bcrypt.compare(adminPassword, requestingAdmin.password);
    if (!isValidPassword) {
      return res.status(403).json({
        success: false,
        message: 'Invalid admin password'
      });
    }

    // Prevent self-demotion
    if (adminId === req.adminId) {
      return res.status(400).json({
        success: false,
        message: 'Cannot revoke your own admin privileges'
      });
    }

    // Find and delete the admin
    const adminToRevoke = await prisma.admin.findUnique({
      where: { id: adminId }
    });

    if (!adminToRevoke) {
      return res.status(404).json({
        success: false,
        message: 'Admin not found'
      });
    }

    await prisma.admin.delete({
      where: { id: adminId }
    });

    // Log the revocation
    await prisma.adminActivity.create({
      data: {
        admin_id: req.adminId,
        action: 'ADMIN_PRIVILEGES_REVOKED',
        details: {
          revoked_admin_id: adminId,
          revoked_admin_email: adminToRevoke.email,
          revoked_admin_name: adminToRevoke.name
        },
        timestamp: new Date()
      }
    });

    res.json({
      success: true,
      message: `Admin privileges revoked for ${adminToRevoke.name}`
    });

  } catch (error) {
    console.error('Error revoking admin privileges:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to revoke admin privileges'
    });
  }
});

module.exports = router;
