const nodemailer = require('nodemailer');
const Helper = require('./helper');
const verificationEmail = require('../emailTemplates/verificationEmail');
const verifiedEmail = require('../emailTemplates/verifiedEmail');
const resetPasswordEmail = require('../emailTemplates/resetPasswordEmail');
const changePasswordEmail = require('../emailTemplates/changePasswordEmail');
const topupEmail = require('../emailTemplates/topupEmail');

// Create a transporter using SMTP
let transporter = nodemailer.createTransport({
  host: process.env.MAIL_HOST,
  port: parseInt(process.env.MAIL_PORT || '587'),
  auth: {
    user: process.env.MAIL_USERNAME,
    pass: process.env.MAIL_PASSWORD,
  },
});

const Mailer = {

  // Helper function to initialize common variables
  initialize: async (domain, uniqueId) => {
    const reseller = await Helper.getResellerBrandTemplate(uniqueId, domain);
    return reseller;
  },

  // General function to send an email
  sendEmail: async (domain, uniqueId, to, subject, htmlContent) => {
    try {
      const reseller = await Helper.getResellerBrandTemplate(uniqueId, domain);
      const info = await transporter.sendMail({
        from: `${reseller.resellerName} <${process.env.MAIL_FROM}>`,
        to,
        subject,
        html: htmlContent,
      });

      console.log("Message sent: %s", info.messageId);
      return "Email sent successfully";
    } catch (error) {
      console.error(`Error sending email: ${error}`);
      throw error;
    }
  },

  // Send verification link
  sendVerificationLink: async (domain, uniqueId, to, url, token) => {
    const reseller = await Mailer.initialize(domain, uniqueId);
    const verificationLink = `${url}verify?email=${encodeURIComponent(to)}&token=${token}`;
    const htmlContent = verificationEmail(to, verificationLink, reseller);

    return Mailer.sendEmail(domain, uniqueId, to, "Verify your email address", htmlContent);
  },

  // Send verified email
  verifiedUser: async (domain, uniqueId, to) => {
    const reseller = await Mailer.initialize(domain, uniqueId);
    const htmlContent = verifiedEmail(to, reseller);

    return Mailer.sendEmail(domain, uniqueId, to, "Email Verification Completed", htmlContent);
  },

  //send Password Confirmation
  verifiedNewPassword: async (domain, uniqueId, to) => {
    const reseller = await Mailer.initialize(domain, uniqueId);
    const htmlContent = changePasswordEmail(to, reseller);

    return Mailer.sendEmail(domain, uniqueId, to, "Email Verification Completed", htmlContent);
  },


  // Send password reset email
  sendResetPasswordLink: async (domain, uniqueId, url, to, token) => {
    const reseller = await Mailer.initialize(domain, uniqueId);
    const resetPasswordLink = `${url}reset-password?email=${encodeURIComponent(to)}&token=${token}`;
    const htmlContent = resetPasswordEmail(to, resetPasswordLink, reseller);

    return Mailer.sendEmail(domain, uniqueId, to, "Reset Password Link", htmlContent);
  },

  //Changed Password email confirmation
  newPasswordConfirmation: async (domain, uniqueId, to) => {
    const reseller = await Mailer.initialize(domain, uniqueId);
    const htmlContent = changePasswordEmail(to, reseller);

    return Mailer.sendEmail(domain, uniqueId, to, "Password Changed Successfully", htmlContent);
  },

  sendTopupConfirmation: async (domain, uniqueId, to, amount) => {
    const reseller = await Mailer.initialize(domain, uniqueId);
    const htmlContent = topupEmail(to, reseller, amount);

    return Mailer.sendEmail(domain, uniqueId, to, "Top-up Successful", htmlContent);
  }

};

module.exports = Mailer;