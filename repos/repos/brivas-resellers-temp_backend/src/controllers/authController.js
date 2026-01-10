const jwt = require('jsonwebtoken');
const Helper = require('../utils/lib/helper');
const { User } = require('../database/models/User');

const authController = {
  // Login user
  login: async (req, res) => {
    try {
      const { email, password } = req.body;
      const referer = req.headers['referer'] || req.headers['referrer'];

      const subdomain = await Helper.getSubDomain(referer);

      const uniqueId = await Helper.getUniqueIdFromBrivas(subdomain);

      if (!uniqueId) {
        console.error("Server error from Brivas")
        return res.status(400).json({
          message: 'Server error'
        });
      }

      // Validate input
      if (!email || !password) {
        return res.status(400).json({
          message: 'Please provide email and password'
        });
      }

      // Find user with password
      const user = await User.findOne({ where: { email: email, domain: subdomain, brivasResellerRef: uniqueId } });

      if (!user) {
        console.error("Error: User not found")
        return res.status(401).json({
          message: 'Invalid credentials' //"User not found"
        });
      }
      if (!user.isActive) {
        return res.status(401).json({
          message: 'Your account is Blacklisted. Please contact your admin.'
        });
      }
      if (!user.isVerified) {
        return res.status(401).json({
          message: 'Your account is not Verified, check your inbox for the verifcation link.'
        });
      }

      // Validate password
      const isValidPassword = await user.validatePassword(password);

      if (!isValidPassword) {
        return res.status(401).json({
          message: 'Invalid credentials'
        });
      }

      // Update last login
      await user.update({
        lastLogin: new Date()
      });

      // Generate JWT token
      const token = jwt.sign(
        { id: user.id, isLogged: user.isLogged },
        process.env.JWT_SECRET,
        { expiresIn: '24h' }
      );
      
      // Set token in HTTP-only cookie
      res.cookie('token', token, {
        httpOnly: true, 
        // secure: process.env.NODE_ENV === 'production',
        secure: true,
        sameSite: 'Strict', // CSRF protection
        maxAge: 24 * 60 * 60 * 1000 // 1 day
      });

      // Return user data and token
      return res.json({
        status: 200,
        message: 'Logged in successfully',
        user: {
          id: user.id,
          firstName: user.firstName,
          lastName: user.lastName,
          email: user.email
        },
        token
      });
    } catch (error) {
      console.error('Login error:', error);
      return res.status(500).json({
        message: 'Server error during login',
        error: error
      });
    }
  },

  // Get current user
  getCurrentUser: async (req, res) => {
    try {
      const referer = req.headers['referer'] || req.headers['referrer'];

      const subdomain = await Helper.getSubDomain(referer);

      const uniqueId = await Helper.getUniqueIdFromBrivas(subdomain);

      if (!uniqueId) {
        console.error("Server error from Brivas");
        return res.status(400).json({
          message: 'Invalid domain name or server error'
        });
      }

      const user = await User.findOne({
        where: { id: req.user.id, domain: subdomain, brivasResellerRef: req.user.brivasResellerRef },
        attributes: ['id', 'brivasResellerRef', 'firstName', 'lastName', 'email', 'phoneNumber', 'isVerified', 'isActive', 'dateOfBirth', 'profileImage'],
      });
      return res.json({
        status: 200,
        message: 'User fetched successfully',
        user
      });
    } catch (error) {
      console.error('Get current user error:', error);
      return res.status(500).json({
        message: 'Server error while fetching user',
        error
      });
    }
  },

  // Logout user
  logout: async (req, res) => {
    try {
      await User.update(
        { lastLogin: new Date(), isLogged: req.user.isLogged + 1 },
        { where: { id: req.user.id } }
      );
      
      // Clear the token cookie
      res.clearCookie('token', {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'Strict'
      });

      return res.json({ message: 'Logged out successfully' });
      ;
    } catch (error) {
      console.error('Logout error:', error);
      return res.status(500).json({
        message: 'Server error during logout',
        error
      });
    }
  },

  // Get user's reseller branding
  getResellerBranding: async (req, res) => {
    try {
      const referer = req.headers['referer'] || req.headers['referrer'];

      const subdomain = await Helper.getSubDomain(referer);

      const uniqueId = await Helper.getUniqueIdFromBrivas(subdomain);

      if (!uniqueId) {
        return res.status(400).json({
          message: 'Invalid domain name or server error'
        });
      }

      const reseller = await Helper.getResellerBrandTemplate(uniqueId, subdomain);

      res.json({
        status: 200,
        message: 'Reseller Brand Template fetched successfully',
        template: {
          templateId: reseller.templateId,
          resellerName: reseller.resellerName,
          title: reseller.title,
          supportMail: reseller.supportMail,
          physicalAddress: reseller.physicalAddress,
          supportPhoneNumber: reseller.supportPhoneNumber,
          primaryColor: reseller.primaryColor,
          secondaryColor: reseller.secondaryColor,
          introText: reseller.introText,
          aboutUs: reseller.aboutUs,
          copy: reseller.copy,
          logo: reseller.logo,
          instagramLink: reseller.instagramLink,
          facebookLink: reseller.facebookLink,
          twitterLink: reseller.twitterLink,
        }
      });

    } catch (error) {
      console.error('Get Reseller Brand Template error:', error);
      res.status(500).json({
        message: 'Server error while fetching reseller template'
      });
    }
  },

};

module.exports = authController;