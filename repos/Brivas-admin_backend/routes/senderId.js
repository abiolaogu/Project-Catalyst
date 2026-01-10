const { Router } = require("express")
const { adminAuth } = require('../middleware/auth');
const { senderId_metrics } = require("../controllers/metrics");
const { fetch_sender_id_requests, fetchSenderIdDetail, validateSenderId } = require("../controllers/senderId")

const router = Router();

router.get("/metrics", adminAuth, senderId_metrics)
router.get("/requests", adminAuth, fetch_sender_id_requests)
router.get("/requests/:id", adminAuth, fetchSenderIdDetail)
router.post("/requests/:id/validate", adminAuth, validateSenderId)



module.exports = {
    senderIdRouter: router
}