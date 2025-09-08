// Default security settings configuration
export const securitySettings = {
  passwordPolicy: {
    minLength: 8,
    requireUppercase: true,
    requireLowercase: true,
    requireNumbers: true,
    requireSpecialChars: true,
    maxAge: 90, // days
    historyCount: 5 // number of previous passwords to remember
  },
  twoFactorAuth: {
    enabled: false,
    method: 'email', // 'email', 'sms', 'authenticator'
    backupCodes: true
  },
  sessionTimeout: 30, // minutes
  maxLoginAttempts: 5,
  lockoutDuration: 15, // minutes
  encryption: {
    algorithm: 'AES-256-GCM',
    keyRotationDays: 90
  },
  auditLogging: {
    enabled: true,
    retentionDays: 365,
    logLevel: 'INFO' // 'DEBUG', 'INFO', 'WARN', 'ERROR'
  },
  backup: {
    autoBackup: true,
    backupInterval: 24, // hours
    retentionCount: 30, // number of backups to keep
    encryptBackups: true
  },
  permissions: {
    defaultRole: 'student',
    adminRequiresTwoFactor: true,
    sessionConcurrency: 1 // max concurrent sessions per user
  }
};

// Security validation functions
export const validatePasswordPolicy = (password, policy = securitySettings.passwordPolicy) => {
  const errors = [];
  
  if (password.length < policy.minLength) {
    errors.push(`Password must be at least ${policy.minLength} characters long`);
  }
  
  if (policy.requireUppercase && !/[A-Z]/.test(password)) {
    errors.push('Password must contain at least one uppercase letter');
  }
  
  if (policy.requireLowercase && !/[a-z]/.test(password)) {
    errors.push('Password must contain at least one lowercase letter');
  }
  
  if (policy.requireNumbers && !/\d/.test(password)) {
    errors.push('Password must contain at least one number');
  }
  
  if (policy.requireSpecialChars && !/[!@#$%^&*(),.?":{}|<>]/.test(password)) {
    errors.push('Password must contain at least one special character');
  }
  
  return {
    isValid: errors.length === 0,
    errors
  };
};

// Security level constants
export const SECURITY_LEVELS = {
  LOW: 'low',
  MEDIUM: 'medium',
  HIGH: 'high',
  CRITICAL: 'critical'
};

// Log levels
export const LOG_LEVELS = {
  DEBUG: 'DEBUG',
  INFO: 'INFO',
  WARN: 'WARN',
  ERROR: 'ERROR'
};

// Default permissions structure
export const DEFAULT_PERMISSIONS = {
  admin: [
    'user.create',
    'user.read',
    'user.update',
    'user.delete',
    'role.create',
    'role.read',
    'role.update',
    'role.delete',
    'system.settings',
    'system.backup',
    'system.logs',
    'attendance.manage',
    'department.manage',
    'announcement.manage'
  ],
  teacher: [
    'user.read',
    'attendance.view',
    'attendance.mark',
    'student.view',
    'announcement.view',
    'leave.view'
  ],
  student: [
    'attendance.view.own',
    'announcement.view',
    'leave.request',
    'profile.update.own'
  ]
};
