/**
 * Socket Manager — Real-time WebSocket communication
 * 
 * Handles real-time events:
 * - attendance:update — broadcast when attendance is marked
 * - risk:update — push risk changes to connected users
 * - alert:new — push smart alerts
 * 
 * Uses JWT for socket authentication.
 */

const { Server } = require('socket.io');
const jwt = require('jsonwebtoken');
const { eventBus, EVENTS } = require('./eventBus');

class SocketManager {
  constructor() {
    this.io = null;
    this.connectedUsers = new Map(); // userId → Set<socketId>
  }

  /**
   * Initialize Socket.IO with HTTP server
   */
  initialize(httpServer) {
    this.io = new Server(httpServer, {
      cors: {
        origin: [
          'http://localhost:5173',
          'http://localhost:3000',
          'https://attend-ease-steel.vercel.app',
          'https://attendease-six.vercel.app',
          process.env.FRONTEND_URL,
          process.env.MOBILE_APP_URL,
        ].filter(Boolean),
        methods: ['GET', 'POST'],
        credentials: true,
      },
      pingTimeout: 60000,
      pingInterval: 25000,
    });

    // JWT authentication middleware for sockets
    this.io.use((socket, next) => {
      const token = socket.handshake.auth?.token || socket.handshake.headers?.authorization?.split(' ')[1];
      
      if (!token) {
        return next(new Error('Authentication required'));
      }

      try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        socket.user = decoded;
        next();
      } catch (err) {
        return next(new Error('Invalid token'));
      }
    });

    // Connection handler
    this.io.on('connection', (socket) => {
      const userId = socket.user.id;
      const userRole = socket.user.role;

      // Track connected user
      if (!this.connectedUsers.has(userId)) {
        this.connectedUsers.set(userId, new Set());
      }
      this.connectedUsers.get(userId).add(socket.id);

      console.log(`[Socket] User connected: ${userId} (${userRole}) — socket: ${socket.id}`);

      // Join role-based rooms
      socket.join(`role:${userRole}`);
      socket.join(`user:${userId}`);

      // Handle disconnection
      socket.on('disconnect', () => {
        const userSockets = this.connectedUsers.get(userId);
        if (userSockets) {
          userSockets.delete(socket.id);
          if (userSockets.size === 0) {
            this.connectedUsers.delete(userId);
          }
        }
        console.log(`[Socket] User disconnected: ${userId}`);
      });

      // Handle client subscribing to course updates
      socket.on('subscribe:course', (courseId) => {
        socket.join(`course:${courseId}`);
      });

      socket.on('unsubscribe:course', (courseId) => {
        socket.leave(`course:${courseId}`);
      });
    });

    // Register event bus handlers for real-time broadcasting
    this._registerEventHandlers();

    console.log('[Socket] WebSocket server initialized');
    return this.io;
  }

  /**
   * Register event bus → Socket.IO broadcast handlers
   */
  _registerEventHandlers() {
    // Broadcast attendance updates
    eventBus.on(EVENTS.ATTENDANCE_MARKED, async ({ studentId, courseId, status }) => {
      // Notify the student
      this.emitToUser(studentId, 'attendance:update', {
        courseId,
        status,
        timestamp: new Date().toISOString(),
      });

      // Notify everyone watching this course
      this.emitToRoom(`course:${courseId}`, 'attendance:update', {
        studentId,
        status,
        timestamp: new Date().toISOString(),
      });
    });

    // Broadcast risk alerts
    eventBus.on(EVENTS.RISK_DETECTED, async ({ studentId, courseId, riskLevel, riskScore, attendancePct }) => {
      this.emitToUser(studentId, 'risk:update', {
        courseId,
        riskLevel,
        riskScore,
        attendancePct,
        timestamp: new Date().toISOString(),
      });

      // Notify faculty/admins
      this.emitToRoom('role:FACULTY', 'alert:new', {
        type: 'risk',
        studentId,
        courseId,
        riskLevel,
        message: `Student risk level: ${riskLevel} (${attendancePct}%)`,
        timestamp: new Date().toISOString(),
      });

      this.emitToRoom('role:ADMIN', 'alert:new', {
        type: 'risk',
        studentId,
        courseId,
        riskLevel,
        message: `Student risk level: ${riskLevel} (${attendancePct}%)`,
        timestamp: new Date().toISOString(),
      });
    });

    // Broadcast threshold breaches
    eventBus.on(EVENTS.THRESHOLD_BREACH, async ({ studentId, courseId, currentPct, threshold }) => {
      this.emitToUser(studentId, 'alert:new', {
        type: 'threshold',
        message: `⚠️ Your attendance has dropped to ${currentPct}%, below the ${threshold}% threshold.`,
        courseId,
        currentPct,
        threshold,
        timestamp: new Date().toISOString(),
      });
    });

    // Broadcast anomalies
    eventBus.on(EVENTS.ANOMALY_DETECTED, async (data) => {
      this.emitToRoom('role:ADMIN', 'alert:new', {
        type: 'anomaly',
        ...data,
        timestamp: new Date().toISOString(),
      });
    });
  }

  /**
   * Emit event to a specific user (all their connected sockets)
   */
  emitToUser(userId, event, data) {
    if (this.io) {
      this.io.to(`user:${userId}`).emit(event, data);
    }
  }

  /**
   * Emit event to a room
   */
  emitToRoom(room, event, data) {
    if (this.io) {
      this.io.to(room).emit(event, data);
    }
  }

  /**
   * Emit event to all connected clients
   */
  broadcast(event, data) {
    if (this.io) {
      this.io.emit(event, data);
    }
  }

  /**
   * Get connection stats
   */
  getStats() {
    return {
      totalConnections: this.connectedUsers.size,
      users: Array.from(this.connectedUsers.entries()).map(([userId, sockets]) => ({
        userId,
        connections: sockets.size,
      })),
    };
  }
}

module.exports = new SocketManager();
