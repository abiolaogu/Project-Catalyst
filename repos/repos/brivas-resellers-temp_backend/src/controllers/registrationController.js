const { User } = require('../database/models/User');
const { PasswordReset } = require('../database/models/PasswordReset');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const Helper = require('../utils/lib/helper');
const Mailer = require('../utils/lib/mailer');

const registrationController = {
  // Register new user
  register: async (req, res) => {
    try {
      const { firstName, lastName, email, password, phoneNumber } = req.body;
      const referer = req.headers['referer'] || req.headers['referrer'];
     
      const subdomain =  await Helper.getSubDomain(referer);

      const uniqueId = await Helper.getUniqueIdFromBrivas(subdomain);

      if (!uniqueId) {
        console.error("Server error from Brivas");
        return res.status(400).json({
          message: 'Invalid domain name or server error'
        });
      }

      // Validate input
      if (!firstName || !lastName || !email || !password) {
        return res.status(400).json({
          message: 'Please provide all required fields'
        });
      }

      // Check if user already exists
      const existingUser = await User.findOne({ where: { email, domain: subdomain, brivasResellerRef: uniqueId } });
      
      if (existingUser) {
        return res.status(400).json({
          message: 'User with this email already exists'
        });
      }
      const verificationToken = await Helper.generateRandomToken();

      // Create user
      const user = await User.create({
        firstName,
        lastName,
        email,
        phoneNumber,
        password,
        lastLogin: new Date(),
        verificationToken,
        domain: subdomain,
        brivasResellerRef: uniqueId
      });
      // Send verification token to email address
      await Mailer.sendVerificationLink(user.domain, user.brivasResellerRef, user.email, referer, verificationToken);

      // Generate JWT token
      const token = jwt.sign(
        { id: user.id, isLogged: user.isLogged },
        process.env.JWT_SECRET,
        { expiresIn: '24h' }
      );

      // Return user data and token
      return res.status(201).json({
        status: 200,
        message: 'Registration successful! Check your inbox to verify your account.',
        user: {
          id: user.id,
          firstName: user.firstName,
          lastName: user.lastName,
          email: user.email
        },
        token
      });
    } catch (error) {
      console.error('Registration error:', error);
      if (error.name === 'SequelizeValidationError') {
        return res.status(400).json({
          message: error.errors[0].message
        });
      }
      return res.status(500).json({
        message: 'Server error during registration', 
        error: error
      });
    }
  },

  // Verify email
  verifyEmail: async (req, res) => {
    try {
      const { email, token } = req.query;
      const referer = req.headers['referer'] || req.headers['referrer'];

      const subdomain =  await Helper.getSubDomain(referer);

      const uniqueId = await Helper.getUniqueIdFromBrivas(subdomain);

      if (!uniqueId) {
        console.error("Server error from Brivas");
        return res.status(400).json({
          message: 'Invalid domain name or server error'
        });
      }

      if (!email || !token) {
        return res.status(400).json({ error: "Email and token are required" });
      }

      // Find user by email and verification token
      const user = await User.findOne({ where: { email: email, domain: subdomain} });
      if (user.isVerified && user.verificationToken == null) {
        return res.status(400).json({ error: "User has already been verified" });
      }
      if (!user && user.verificationToken !== token ){
        return res.status(400).json({ error: "Invalid or expired verification token" });
      }
      
      // Update user's email verification status
      await User.update(
        { isVerified: true, verificationToken: null },
        { where: { id: user.id } }
      );
      await Mailer.verifiedUser(user.domain, user.brivasResellerRef, user.email);

      return res.status(200).json({ message: 'Email verified successfully' });

    } catch (error) {
      console.error('Email verification error:', error);
      return res.status(400).json({
        message: 'Invalid or expired verification token'
      });
    }
  }, 

  resendVerifyEmail: async (req, res) => {
    try {
      const { email } = req.body;

      const referer = req.headers['referer'] || req.headers['referrer'];

      const subdomain =  await Helper.getSubDomain(referer);

      const uniqueId = await Helper.getUniqueIdFromBrivas(subdomain);

      if (!uniqueId) {
        console.error("Server error from Brivas");
        return res.status(400).json({
          message: 'Invalid domain name or server error'
        });
      }

      if (!email) {
        return res.status(400).json({ error: "Email is required" });
      }

      const user = await User.findOne({ where: { email: email, domain: subdomain, brivasResellerRef: uniqueId } });

      if (!user) {
        console.error("Error: User not found");
        return res.status(404).json({ message: 'Invalid credentials' }) //"User not found" });
      }
      if (user.isVerified) {
        return res.status(400).json({ error: "User has already been verified" });
      }

      await Mailer.sendVerificationLink(user.domain, user.brivasResellerRef, user.email, referer, user.verificationToken);

      return res.status(200).json({ message: 'Verification email resent successfully' });

    } catch (error) {
      console.error('Resend verification email error:', error);
      return res.status(500).json({
        message: 'Server error during resend verification email'
      });
    }
  },

  forgotPassword: async (req, res) => {
    try {
      const referer = req.headers['referer'] || req.headers['referrer'];

      const subdomain =  await Helper.getSubDomain(referer);

      const uniqueId = await Helper.getUniqueIdFromBrivas(subdomain);

      if (!uniqueId) {
        console.error("Server error from Brivas");
        return res.status(400).json({
          message: 'Invalid domain name or server error'
        });
      }

      const user = await User.findOne({ where: { email: req.body.email, domain: subdomain } });

      if (!user) {
        console.error("Error: User not found");
        return res.status(404).json({ message: 'Invalid credentials' }) //"User not found" });
      }
      const resetToken = await Helper.generateRandomToken(24);

      await PasswordReset.create({
        userId: user.id,
        token: resetToken,
      });
      await Mailer.sendResetPasswordLink(user.domain, user.brivasResellerRef, referer, user.email, resetToken);

      return res.status(200).json({ message: 'Reset password link sent to your email' });

    } catch (error) {
      console.error('Reset password error:', error);
      return res.status(400).json({
        message: 'Error sending reset password link'
      });
    }
  }, 

  resetPassword: async (req, res) => {
    try {
      const { email, token } = req.query;
      const referer = req.headers['referer'] || req.headers['referrer'];

      const subdomain =  await Helper.getSubDomain(referer);

      const uniqueId = await Helper.getUniqueIdFromBrivas(subdomain);

      if (!uniqueId) {
        console.error("Server error from Brivas");
        return res.status(400).json({
          message: 'Invalid domain name or server error'
        });
      }

      if (!email || !token) {
        return res.status(400).json({ error: "Email and token are required" });
      }
      const user = await User.findOne({ where: { email: email, domain: subdomain } });
      if (!user) {
        console.error("Error: User not found");
        return res.status(404).json({ error: "Invalid credentials" }); // User not found
      }
      const reset = await PasswordReset.findOne({
        where: { userId: user.id, token: token }
      });
      if (!reset) {
        return res.status(400).json({ error: "Invalid or expired reset token" });
      }
      const { password, confirm_password } = req.body;

      if (!password ) {
        return res.status(400).json({ error: "Enter your new password" });
      }
      if (!password || !confirm_password || password !== confirm_password) {
        return res.status(400).json({ error: "Passwords do not match" });
      }

      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash(password, salt);

      await User.update(
        { password: hashedPassword },
        { where: { id: user.id } }
      );
      await PasswordReset.destroy({ where: { userId: user.id } });

      return res.status(200).json({ message: 'Password Reset Successful' });

    } catch (error) {
      console.error('Resetting password error:', error);
      return res.status(400).json({
        message: 'Error sending resetting password'
      });
    }
  }, 
  
};

module.exports = registrationController;