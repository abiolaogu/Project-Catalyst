const {Router} = require("express")
const multer = require("multer")
const { adminAuth } = require('../middleware/auth');
const { user_metrics_2 } = require("../controllers/metrics");
const { fetch_users, fetchUserDetail, deleteUser, resetUserPassword, createSMPPConnection } = require("../controllers/users");

const router = Router();

router.get("/metric", adminAuth, user_metrics_2 )
router.get("/all", adminAuth, fetch_users)
router.get("/all/:userId", adminAuth, fetchUserDetail)
router.delete("/all/:userId/delete", adminAuth, deleteUser)
router.get("/all/:userId/resetPassword", adminAuth, resetUserPassword)
router.post("/all/smpp/create", adminAuth, createSMPPConnection)

module.exports = {
    usersRouter: router
}