const { Router } = require("express")
const multer = require("multer")
const { adminAuth } = require('../middleware/auth');
const { growthEngagement, getDeliveryRate, senderIdAnalytics, revCredits, revCreditsGraph, revCreditsBar } = require("../controllers/analytics");


const router = Router();

router.get("/user", adminAuth, growthEngagement)
router.get("/delivery", adminAuth, getDeliveryRate)
router.get("/senderId", adminAuth, senderIdAnalytics)
router.get("/credits", adminAuth, revCredits)
router.get("/credits/graph", adminAuth, revCreditsGraph)
router.get("/credits/bar", adminAuth, revCreditsBar)





module.exports = {
    analyticsRouter: router
}