const Helper = require('../utils/lib/helper');

const externalMiddleware = async (req, res, next) => {
  try {
    // Get token from header
    const token = req.headers.authorization?.split(' ')[1];

    // const uniqueId = await Helper.getUniqueIdFromBrivas("stage.brivas.io");
    const uniqueId = req.body.account_id
    if (!req.body.account_id) {
      return res.status(400).json({ message: 'Account ID is required for authorization' });
    }

    if (!uniqueId) {
      return res.status(400).json({ message: 'Invalid domain name or server error' });
    }
    const reseller = await Helper.getResellerBrandTemplate(uniqueId, "")
    if (!reseller) {
      return res.status(400).json({ message: "Invalid test secret key" });
    }
    const key = process.env.APP_ENV == "development" ? reseller.test_secret_key : reseller.live_secret_key

    if(token != key) {
      return res.status(401).json({ message: "Unauthorized" });
    }
    next();
    
  } catch (error) {

    return res.status(500).json({ message: 'Server error with external middleware', error: "Error with account id" });
  }
};

module.exports = externalMiddleware;