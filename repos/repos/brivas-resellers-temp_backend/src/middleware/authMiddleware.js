const jwt = require('jsonwebtoken');
const { User } = require('../database/models/User');

const authMiddleware = async (req, res, next) => {
  try {
    // Get token from header
    const token = req.headers.authorization?.split(' ')[1];
    
    if (!token) {
      return res.status(401).json({ message: 'No token provided' });
    }

    // Verify token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    
    // Get user from database
    const user = await User.findByPk(decoded.id);
    
    if (!user) {
      console.error("Error: User not found");
      return res.status(401).json({ message: 'Invalid credentials' }) //"User not found" });
    }

    // Check if the islogged matches the database version
    if (!user || user.isLogged !== decoded.isLogged) {
      return res.status(401).json({ message: 'Invalid or expired token' });
    }

    // Add user to request object
    req.user = user;
    next();
  } catch (error) {
    if (error.name === 'JsonWebTokenError') {
      return res.status(401).json({ message: 'Invalid token' });
    }
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({ message: 'Token expired' });
    }
    return res.status(500).json({ message: 'Server error', error });
  }
};

module.exports = authMiddleware;