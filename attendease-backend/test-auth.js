require('dotenv').config();
const jwt = require('jsonwebtoken');

console.log('JWT_SECRET:', process.env.JWT_SECRET);

// Test token generation
const testUser = {
  id: 'test-user-id',
  email: 'test@example.com',
  role: 'FACULTY'
};

const token = jwt.sign(testUser, process.env.JWT_SECRET, { expiresIn: '24h' });
console.log('Generated token:', token);

// Test token verification
try {
  const decoded = jwt.verify(token, process.env.JWT_SECRET);
  console.log('Token verified successfully:', decoded);
} catch (error) {
  console.error('Token verification failed:', error);
} 