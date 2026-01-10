const express = require('express');
const router = express.Router();

const multer = require("multer")
const uploader = multer({ dest: 'template/uploads/' });
const upload = require('../middleware/uploadMiddleware');

// Controllers
const authController = require('../controllers/authController');
const registrationController = require('../controllers/registrationController');
const dashboardController = require('../controllers/dashboardController');
const settingsController = require('../controllers/settingsController');
const messageController = require('../controllers/messageController');
const messageTemplateController = require('../controllers/messageTemplateController');
const contactController = require('../controllers/contactController');
const reportController = require('../controllers/reportController');
const purchaseController = require('../controllers/purchaseController');
const externalController = require('../controllers/externalController');
const senderIDController = require('../controllers/senderIDController');

// Middleware
const authMiddleware = require('../middleware/authMiddleware');
const externalMiddleware = require('../middleware/externalMiddleware');
const uploadMiddleware = require('../middleware/fileUpload');

// Public Routes
router.post('/login', authController.login);
router.post('/register', registrationController.register);
router.post('/verify', registrationController.verifyEmail);
router.post('/resend-verification', registrationController.resendVerifyEmail);
router.post('/forgot-password', registrationController.forgotPassword);
router.post('/reset-password', registrationController.resetPassword);
router.get('/reseller-template', authController.getResellerBranding);


// External Routes
router.post('/user/sender-ids/all', externalMiddleware, externalController.getAllSenderIds);
router.post('/user/sender-ids/:id', externalMiddleware, externalController.getSenderIds);
router.post('/user/sender-id/:id', externalMiddleware, externalController.getSenderId);
router.put('/user/sender-id/:id', externalMiddleware, externalController.updateSenderId);
router.put('/user/sender-id/forward/:id', externalMiddleware, externalController.forwardSenderId);

router.post('/users', externalMiddleware, externalController.getUsers);
router.post('/user/:id', externalMiddleware, externalController.getUserByID);
router.post('/user/activity-logs/:id', externalMiddleware, externalController.getActivityLogs);
router.post('/user/set-price/:id', externalMiddleware, externalController.setUserPrice);

router.post('/user/blacklist/:id', externalMiddleware, externalController.blacklistUser);
router.post('/user/unblacklist/:id', externalMiddleware, externalController.unblacklistUser);
router.post('/user/topup/:id', externalMiddleware, externalController.topUpUser);

router.post('/paystack/callback', purchaseController.getPaymentCallback);

//main
router.post('/paystack/webhook', purchaseController.getPaymentWebhook);

// Protected Routes
router.use(authMiddleware); // any routes below it, is protected

    router.get('/', authController.getCurrentUser);
    router.post('/logout', authController.logout);
    
    // Reseller Routes
   
    // Dashboard
    router.get('/balance', dashboardController.getUserBalance);

    // Sender ID Management
    router.post('/sender-id', uploadMiddleware, senderIDController.addSenderId);
    router.get('/sender-id/:id', senderIDController.getSenderIdById);
    router.get('/sender-ids', senderIDController.getSenderIds);
    router.get('/sender-ids/approved', senderIDController.getApprovedSenderIds);

    // router.put('/sender-id/:id', senderIDController.editSenderId);
    // router.delete('/sender-id/:id', senderIDController.deleteSenderId);

    // Settings
    router.get('/profile', settingsController.getProfile);
    router.put('/profile/edit', upload.single("profileImage"), settingsController.editProfile);
    router.post('/change-password', settingsController.changePassword);
    router.get('/transactions', settingsController.getTransactions);
    router.get('/transaction/:id', settingsController.getTransactionById);

    // Messaging
    router.post('/message', messageController.sendMessage); // *************** TO TEST ****************** (BRIVAS API 3rd party support)
    router.get('/messages', messageController.getMessages);
    router.get('/message/:id', messageController.getMessage);
    router.post('/message/schedule', messageController.scheduleMessage); // *************** TO TEST ****************** (BRIVAS API 3rd party support)
    router.get('/messages/scheduled', messageController.getScheduledMessages);

    // Messaging Templates
    router.get('/message-templates', messageTemplateController.getTemplates);
    router.get('/message-template/:id', messageTemplateController.getTemplate);
    router.post('/message-template', messageTemplateController.addTemplate);
    router.put('/message-template/:id', messageTemplateController.editTemplate);
    router.delete('/message-template/:id', messageTemplateController.deleteTemplate);

    // Contact Management
    router.get('/contacts', contactController.getContacts);
    router.get('/contact/:id', contactController.getContactbyId);
    router.post('/contact', contactController.addContact);
    router.put('/contact/:id', contactController.editContact);
    router.delete('/contact/:id', contactController.deleteContact);
    router.get('/contact-groups', contactController.getContactGroups);
    router.post('/contact-group', contactController.addContactGroup);
    router.put('/contact-group/:id', contactController.editContactGroup);
    // router.post('/contact/bulk', contactController.addBulkContact); 
    router.get('/download-template', contactController.getDownloadTemplate);
    router.post('/contact/import', uploader.single("file"), contactController.addBulkContactCSV); 
    
    // Reports and Analytics
    router.get('/delivery-report', reportController.getDeliveryReport);
    router.get('/cost-analysis', reportController.getCostAnalysis);
    // router.get('/usage', reportController.getUsage);

    //SMS Purchase
    router.post('/topup/initialize', purchaseController.getTopupInitialize);



module.exports = router;
