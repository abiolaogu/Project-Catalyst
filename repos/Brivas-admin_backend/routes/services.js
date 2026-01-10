const {Router} = require("express")
const { adminAuth } = require('../middleware/auth');
const { service_metrics } = require("../controllers/metrics");


const router = Router();

router.get("/metric", adminAuth, service_metrics )

module.exports = {
    servicesRouter : router
}