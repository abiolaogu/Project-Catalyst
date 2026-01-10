const Helper = require('../utils/lib/helper');
const jwt = require('jsonwebtoken');
const { User } = require('../database/models/User');

const fileViewMiddleware = async (req, res, next) => {
  try {
    // Get token from header
    const token = req.headers.authorization?.split(' ')[1];
    
    if (!token) {
      return res.status(401).json({ message: 'No token provided' });
    }

    if (req.body.account_id !== undefined) {
      const reseller = await Helper.getResellerBrandTemplate(req.body.account_id, "");
      const key = process.env.APP_ENV == "development" ? reseller.test_secret_key : reseller.live_secret_key
      if (key != token ) {
        return res.status(401).json({ message: 'Invalid test secret key' });
      }
    } else {
      let decoded;
      decoded = jwt.verify(token, process.env.JWT_SECRET);
      if(!decoded) {
        return res.status(401).json({ message: 'Unauthorized Token' });
      }
      const user = await User.findByPk(decoded.id);
      
      if (!user) {
        console.error("Error: User not found");
        return res.status(401).json({ message: 'Invalid credentials' })//"User not found" });
      }
      if (!user || user.isLogged !== decoded.isLogged) {
        return res.status(401).json({ message: 'Invalid or expired token' });
      } 
    }

    next();
    
  } catch (error) {
    console.error('File view middleware error: ', error);
    return res.status(401).json({ message: 'Invalid Token', error });
  }
};

module.exports = fileViewMiddleware;
