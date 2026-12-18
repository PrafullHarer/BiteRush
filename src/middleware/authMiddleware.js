/**
 * Authentication Middleware
 * Validates and issues JSON Web Tokens (JWT) for protected routes.
 */

const jwt = require('jsonwebtoken');
require('dotenv').config();

const JWT_SECRET = process.env.JWT_SECRET || 'super_secret_jwt_key_987654321';

/**
 * Sign a JWT for an authenticated user.
 */
function signAuthToken(user, rememberMe = true) {
  const userId = (user._id || user.id).toString();
  const expiresIn = rememberMe ? '30d' : '1d';
  return {
    token: jwt.sign(
      { id: userId, email: user.email, fullname: user.fullname },
      JWT_SECRET,
      { expiresIn }
    ),
    expiresIn
  };
}

/**
 * Express middleware to validate Bearer JWT tokens.
 */
function authenticateToken(req, res, next) {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.startsWith('Bearer ')
    ? authHeader.slice(7).trim()
    : null;

  if (!token) {
    return res.status(401).json({
      success: false,
      message: 'Access denied. Please sign in to continue.'
    });
  }

  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) {
      return res.status(403).json({
        success: false,
        message: 'Your session has expired or is invalid. Please sign in again.'
      });
    }
    req.user = user;
    next();
  });
}

module.exports = {
  authenticateToken,
  signAuthToken,
  JWT_SECRET
};
