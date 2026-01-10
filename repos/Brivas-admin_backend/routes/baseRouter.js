const express = require('express');
const base = require("../controllers/base");

// const multer = require("multer")
// const upload = multer({ dest: 'tmp/csv/' });
const { adminAuth } = require('../middleware/auth');
const { usersRouter } = require('./users');
const { servicesRouter } = require('./services');
const { senderIdRouter } = require('./senderId');
const { analyticsRouter } = require('./analytics');
const { settingRouter } = require('./settings');


const router = express.Router();


router.post("/login", base.login);

router.use("/user", usersRouter)
router.use("/services", servicesRouter)
router.use("/senderId", senderIdRouter)
router.use("/analytics", analyticsRouter)
router.use("/settings", settingRouter)
router.post("/create", adminAuth, base.create_Admin);
router.get("/logout", adminAuth, base.logout)


module.exports = router;