const express = require('express');
const baseController = require('../controllers/baseController');
const flashCallController = require('../controllers/flashCallController');
const inboundCallcontroller = require('../controllers/inboundCallController');
const smsController = require('../controllers/smsController');
const smsOTPController = require('../controllers/smsOTPController');
const ussdcontroller = require('../controllers/ussdController');
const mnosController = require('../controllers/mnosController');
const providerController = require('../controllers/providerController');
const ocscontroller = require('../controllers/ocsController');
const socialcontroller = require('../controllers/socialController');
const voiceController = require('../controllers/voiceController');
const appsController = require("../controllers/appsController");
const bulkSMSController = require("../controllers/bulkSMSController");
const contactController = require("../controllers/contactsController");
const keepAlivecontroller = require("../controllers/keepAliveController");
const outboundController = require("../controllers/outboundController")
const serviceController = require("../controllers/servicesController")
const balanceController = require("../controllers/balanceController")
const templateController = require("../controllers/templateController")
const voiceOtpController = require('../controllers/voiceOtpController');
const senderIdController = require('../controllers/senderIdController');


const multer = require("multer")
const upload = multer({ dest: 'tmp/csv/' });

const { preAuth, auth, flashAuth, smsAuth, inboundCallAuth, smsOTPAuth, bulkSMSAuth, smsMOAuth, resellerApiAuth } = require('../middleware/auth_new');
const { docuploadMiddleware } = require("../middleware/service")

const router = express.Router();

// SDP endpoints
// https://smsc.brivas.io/ussd/callback
// For USSD menu interaction between MTN and the SDP
// Also, it was also mistakenly given to MTN for subscription notification for the OCCUPATE service

// https://smsc.brivas.io/service/subscription
// Given to MTN for service subscription notification except for GLO and OCCUPATE

// http://102.217.214.3:8008/service/subscription
// Given to GLO for service subscription notification because GLO wanted an IP based url


router.post('/register', baseController.register);
router.get('/pending/email', preAuth, baseController.pendingMail);
router.post('/account/verify', baseController.accountVerify);
router.get('/account/create', preAuth, baseController.getAccountCreate);
router.post('/account/create', preAuth, baseController.postAccountCreate);
router.post('/account/otp/send', preAuth, baseController.accountOTPSend);
router.get('/account/otp/verify', preAuth, baseController.getAccountOTPVerify);
router.post('/account/otp/verify', preAuth, baseController.postAccountOTPVerify);
router.post('/login', baseController.login);
router.post('/password/forgot', baseController.passwordForgot);
router.post('/password/reset', baseController.passwordReset);
router.get('/profile', auth, baseController.getProfile);
router.get('/get-logs-for-all-services', auth, baseController.getUserDailyServices);
router.put('/profile/update', auth, baseController.updateProfile);
router.get('/logout', baseController.logout);
router.get("/reset_key/:type", auth, baseController.resetKey);
router.post('/profile/change-password', auth, baseController.changeUserPassword);


// this part was commented out  because application creation hasn't been reached and settled yet.
// router.post('/app/:app_id', auth, appsController.postApp);
// router.get('/apps', auth, appsController.getApps);
// router.get('/apps/:app_id', auth, appsController.getMyApps);
// router.get('/app/:app_id', auth, appsController.getApp);
// router.put("/apps", auth, appsController.updateApps) //this route is to update details of existing apps

router.get("/app/isEnabled", auth, appsController.checkIfAppEnabled)
router.post("/apps/enable", auth, appsController.enableDisable)
router.put("/apps/update", auth, appsController.updateService)
router.get("/apps/fetch", auth, appsController.fetchServices)

router.post('/sms/otp', smsOTPAuth, smsOTPController.otp);
router.post('/sms/otp/verify', smsOTPAuth, smsOTPController.verifyOtp);
router.post("/sms/otp/setup", auth, smsOTPController.setupOtpService)
router.put("/sms/otp/setup", smsOTPAuth, smsOTPController.updateOTPService)
router.post("/sms/otp/test", smsOTPAuth, smsOTPController.testOTP)
router.get("/sms/otp/get-details", smsOTPAuth, smsOTPController.getOtpSetting)
router.post('/sms/send', smsAuth, smsController.send);
router.get("/sms/otp/history", auth, smsOTPController.history)
router.get("/sms/otp/metric/perc", auth, smsOTPController.performanceMetricPercentages)

router.post("/balance/topup", auth, balanceController.topup)
router.get("/balance/fetch", auth, balanceController.getBalance)
router.get("/transactions/fetch", auth, balanceController.getTransactions)
router.post("/transactions/account-statement", auth, balanceController.generateAccountStatement)
router.post("/payment/webhook", balanceController.paymentWebhook)

router.get("/bulk-sms/insights", auth, bulkSMSController.insights)
router.post("/bulk-sms/send", bulkSMSAuth, bulkSMSController.bulkSendLmdb);
// router.get("/bulk-sms/balance", bulkSMSAuth, bulkSMSController.getBalance);
router.post("/bulk-sms/schedule", bulkSMSAuth, bulkSMSController.schedule);
router.get("/performance", auth, appsController.getTotalPerformance)

// router.post("/template/")

// router.get("/bulk-sms/contacts", auth, contactController.get_contact_list);
// router.post("/bulk-sms/contact", auth, upload.single("file"), contactController.file_upload);

// router.post("/bulk-sms/callback", bulkSMSController.callback);

router.post("/bulk-sms/pricing", bulkSMSController.calculate_price);
router.get("/bulk-sms/history", bulkSMSAuth, bulkSMSController.history)

router.get("/contacts/get_contact_list", auth, contactController.get_contact_list);
router.post("/contacts/upload", auth, upload.single("file"), contactController.file_upload)
router.get("/contacts/download_template", contactController.template_download)
router.delete("/contacts/delete", auth, contactController.delete_contact_list)
// router.get("/contacts/fetch_msidns", auth,contactController.get_contacts)

router.post("/operator/resolve", contactController.getNetworkForMobile)

router.post("/contacts/add_registered_msidns", auth, contactController.add_msidns)

router.post('/tok9ja/sms/mt/dlr', smsController.tok9jaSmsMtDlr);
router.post('/mtn/sms/mt/dlr', smsController.mtnSmsMtDlr); //given to paic
router.post('/airtel/sms/mt/dlr', smsController.airtelSmsMtDlr); //given to paic
router.post('/glo/sms/mt/dlr', smsController.gloSmsMtDlr); //given to paic
router.post('/9mobile/sms/mt/dlr', smsController._9MobileSmsMtDlr); //given to paic

router.post('/smsc/dlr/bulk/promotional', smsController.smscDlrPromotional); //given to paic for the new version of smsc
router.post('/smsc/dlr/bulk/transactional', smsController.smscDlrTransactional); //given to paic for the new version of smsc
router.post('/smsc/dlr/bulk/corporate', smsController.smscDlrCorporate); //given to paic for the new version of smsc
router.post('/smsc/dlr/mt', smsController.smscDlrMT); //given to paic for the new version of smsc

router.post('/ivr/webhook', appsController.ivrWebhook);
// router.get('/ivr/webhook', baseController.ivrWebhook);

router.post('/call/agent/service/webhook', voiceController.callAgentServiceCallback); //this endpoint is given to Tomide for Special Call Agent Services to determine if IVR or not
router.post('/call/agent/status/webhook', voiceController.callAgentStatusWebhook); //this endpoint is given to Tomide for Special Call Agent Services to register when a call starts ringing
router.post('/call/agent/message', voiceController.sendMsgTocallAgent);

router.post('/voice-call/webhook', inboundCallcontroller.webhook);
router.post('/voice-call/client', inboundCallAuth, inboundCallcontroller.createClient);
// router.post('/voice-call/callback', inboundCallcontroller.callback);

router.post('/flash-call/callback', flashCallController.callback);
router.post("/flash-call/setup", auth, flashCallController.setupFlashCall);
router.put("/flash-call/setup", flashAuth, flashCallController.updateFlashCallService);
router.get('/flash-call/get-details', flashAuth, flashCallController.getFlashCallSetting);
// router.post("/flash-call/enable", auth, flashCallController.setupFlashCall);
router.post('/flash-call/call', flashAuth, flashCallController.call);
router.post('/flash-call/verify', flashAuth, flashCallController.verify);
router.get("/flash-call/history", auth, flashCallController.history);
router.get("/flash-call/metric/perc", auth, flashCallController.performanceMetricPercentages)

// router.get("/flash/test", flashCallController.test)

router.post('/mnos/webhook/9mobile', mnosController._9mobile);

router.post('/mnos/webhook/airtel/cp/notification', mnosController.airtelCPNotification);
router.get('/mnos/webhook/airtel/cp/notification', mnosController.airtelCPNotification);
router.post('/mnos/webhook/airtel/start-stop/notification', mnosController.airtelCPNotification);
router.get('/mnos/webhook/airtel/start-stop/notification', mnosController.airtelCPNotification);

router.post('/mnos/mtn/sms/mo/:slug', mnosController.mtnSmsMo);
router.get('/mnos/mtn/sms/mo/:slug', mnosController.mtnSmsMo);
router.post('/mnos/mtn/sms/mo/dlr/:slug', mnosController.mtnSmsMoDlr);
router.post('/mnos/mtn/ussd/mo/:slug', mnosController.mtnUssdMo);
router.post('/mnos/mtn/ussd/mt/:slug', mnosController.mtnUssdMt);

router.post('/br/hosted/vas', providerController.brHostedVas); //Given to PAIC in ticket BIL-211 for SMS and USSD.
router.post('/self/hosted/mtn/ussd', providerController.selfHostedUssd); //Given to PAIC in ticket BIL-225
router.post('/self/hosted/airtel/ussd', providerController.selfHostedUssd); //Given to PAIC in ticket BIL-225
router.post('/self/hosted/glo/ussd', providerController.selfHostedUssd); //Given to PAIC in ticket BIL-225
router.post('/self/hosted/9mobile/ussd', providerController.selfHostedUssd); //Given to PAIC in ticket BIL-225
router.post('/self/hosted/mtn/sms', providerController.selfHostedSms);
router.post('/self/hosted/airtel/sms', providerController.selfHostedSms);
router.post('/self/hosted/glo/sms', providerController.selfHostedSms);
router.post('/self/hosted/9mobile/sms', providerController.selfHostedSms); //Given to PAIC in ticket BIL-133

router.post('/service/subscribe', auth, providerController.serviceSubscribe); //to be called by 3PP to trigger a charge for a service
router.delete('/service/subscribe', auth, providerController.serviceUnsubscribe); //to be called by 3PP to trigger a unsubscription for a service
router.post('/service/subscription', providerController.serviceSubscriptionCallback); //to receive the notification whenever a subscriber subscribes to a service
router.get('/service/subscription', providerController.serviceSubscriptionCallback_Get); //to just prevent the 404 error. the main callback is the one above
router.post('/service/content', smsMOAuth, providerController.deliverContent); //to deliver content to a subscriber of a service
router.post("/service/callback/test", providerController.contentCallbackTest)
router.post("/service/trx/forward", providerController.forwardSubscriptions)

router.post("/brhosted/service/sms", serviceController.smsCallback) // this is for brhosted callback for the sms services
router.post("/brhosted/service/ussd", serviceController.ussdCallback) // this is for brhosted callback for ussd services

router.get("/service/fetch", auth, serviceController.fetchServiceList)
router.post("/service/create", auth, serviceController.createService)
router.put("/service/update", auth, serviceController.update)
router.post('/service/upload-excel', auth, upload.single('excelFile'), serviceController.uploadExcelServices);
router.delete('/service/delete', auth, serviceController.deleteService);
router.get("/service/history", auth, providerController.history)

router.post('/ussd/callback', ussdcontroller.callback); //this is 

router.post('/client/topup', inboundCallAuth, ocscontroller.topupClient);
router.post("/client/assignToProduct", inboundCallAuth, inboundCallcontroller.assignClientToProduct)
router.post('/client/balance', inboundCallAuth, ocscontroller.getClientBalance);

router.post('/keep-alive/callback', keepAlivecontroller.callback);
// router.post('/client/keep-alive', keepAlivecontroller.keepAlive);

router.get('/inventory/product', ocscontroller.getProducts);
router.get('/inventory/product/:id', ocscontroller.getProduct);
router.post('/inventory/product', ocscontroller.createProduct);
router.delete('/inventory/product/:id', ocscontroller.createProduct);
router.post('/inventory/product/hub', ocscontroller.createProduct);
router.delete('/inventory/product/hub/:id', ocscontroller.createProduct);
router.get('/inventory/product/hub', ocscontroller.createProduct);

router.get('/inventory/service', ocscontroller.createProduct);
router.get('/inventory/service/:id', ocscontroller.createProduct);
router.post('/inventory/service', ocscontroller.createProduct);
router.patch('/inventory/service/:id', ocscontroller.createProduct);
router.delete('/inventory/service/:id', ocscontroller.createProduct);
router.post('/inventory/service/hub', ocscontroller.createProduct);
router.delete('/inventory/service/hub/:id', ocscontroller.createProduct);
router.get('/inventory/service/hub', ocscontroller.createProduct);

router.post('/messaging/whatsapp/callback', socialcontroller.callback);

router.post('/busy/api/test/callback', voiceController.bustApiTestCallback); //remove

router.post("/outbound/callback", outboundController.callback)

// VOICE OTP ROUTES
router.post('/voice-otp/send', auth, voiceOtpController.send);
router.post('/voice-otp/verify', auth, voiceOtpController.verify);
router.post('/voice-otp/callback', voiceOtpController.callback);
router.post('/voice-otp/setup', auth, voiceOtpController.setupVoiceOtp);
router.put('/voice-otp/setup', auth, voiceOtpController.updateVoiceOtpService);
router.get('/voice-otp/settings', auth, voiceOtpController.getVoiceOtpSetting);
router.get('/voice-otp/history', auth, voiceOtpController.history);
router.get('/voice-otp/metric/perc', auth, voiceOtpController.performanceMetricPercentages);

// RESELLER ENDPOINTS
router.post("/bulk-sms/reseller", resellerApiAuth, templateController.getResellerIDByDomain);
router.get("/bulk-sms/reseller/:accountID/template", resellerApiAuth, templateController.getResellerByID);

router.get('/bulk-sms/reseller/templates', auth, templateController.listTemplates);
router.post('/bulk-sms/reseller/domain/check', auth, templateController.checkIfDomainValid);
router.post('/bulk-sms/reseller/domain/create', auth, templateController.createSubDomain);
// router.post('/bulk-sms/reseller/template/publish', auth, templateController.publishTemplate);
router.post('/bulk-sms/reseller/template/publish', auth, templateController.setupTemplate);
router.get("/bulk-sms/reseller/customers", auth, templateController.listResellerCustomers);
router.get("/bulk-sms/reseller/customer/:id", auth, templateController.getResellerCustomer);
router.put("/bulk-sms/reseller/customer/:id", auth, templateController.setResellerCustomer);
router.post("/bulk-sms/reseller/customer/:id/topup", auth, templateController.addCreditToCustomer);
router.post("/bulk-sms/reseller/dns/verify", auth, templateController.verifyDNS);
router.get("/bulk-sms/reseller/senderIDs", auth, templateController.listSenderIDs); //for brivas reseller on the brivas web
router.put("/bulk-sms/reseller/senderID/:id", auth, templateController.setSenderIDStatus);

router.get("/bulk-sms/reseller/sender-ids", auth, senderIdController.listSenderIds); //for bulk sms reseller API
router.post("/bulk-sms/sender-id/request", auth, docuploadMiddleware, senderIdController.request_Sender_id);
router.post("/sender_id/request", auth, docuploadMiddleware, senderIdController.request_Sender_id); //confirm from Chigozie and remove if necessary
router.post("/sender_id/validate", senderIdController.check_input_sender_id);
router.get("/sender_id/fetch", auth, senderIdController.get_senderIds); //confirm from Chigozie and remove if necessary

// router.post('/temp', inboundCallcontroller.temp);
router.post('/temp', voiceController.callAgentTest);
// router.post("/lmdb/test", bulkSMSAuth, bulkSMSController.bulkSendLmdb)
// router.get("/lmdb/test", bulkSMSController.loogTablesData)
router.post("/apps/setup", auth, appsController.enableService) // dummy route to enable sms without setting up templates
// router.get("/service/test", providerController.testServicesRelationship)

router.post('/airtel/ppo/callback', voiceController.airtelPPOCallback);
router.get('/airtel/ppo/callback', voiceController.airtelPPOCallback);

module.exports = router;