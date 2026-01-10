const {Router} = require("express")
const { adminAuth } = require('../middleware/auth');
const { fetchPlatformServiceSettings, createPlatformServiceSettings, updatePlatformServiceSettings, createASettingDetail, fetchLegalAndCompliance, updateLegalAndCompliance } = require("../controllers/settings");
// const { user_metrics_2 } = require("../controllers/metrics");
// const { fetch_users, fetchUserDetail, deleteUser, resetUserPassword } = require("../controllers/users");

const router = Router();

// router.get("/metric", adminAuth, user_metrics_2 )
// router.get("/all", adminAuth, fetch_users)
// router.get("/all/:userId", adminAuth, fetchUserDetail)
// router.delete("/all/:userId/delete", adminAuth, deleteUser)
// router.get("/all/:userId/resetPassword", adminAuth, resetUserPassword)


router.get("/preference", adminAuth, fetchPlatformServiceSettings)
router.post("/preference", adminAuth, createPlatformServiceSettings)
router.put("/preference/:uid", adminAuth, updatePlatformServiceSettings)

router.get("/legalCompliance", adminAuth, fetchLegalAndCompliance)
router.put("/legalCompliance", adminAuth, updateLegalAndCompliance)
// router.get("/legalCompliance", adminAuth, fetchLegalAndCompliance)

router.post("/", adminAuth, createASettingDetail)

module.exports = {
    settingRouter: router
}