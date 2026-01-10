const { User } = require('../database/models/User');

const dashboardController = {

    // GET reseller welcome message
    getWelcome: async (req, res) => {   
        try {
            const user =  await User.findByPk(req.user.id);
            if (!user) {
                return res.status(401).json({
                    message: 'Invalid credentials'
                });
            }
            const welcomeMessage = await BrivasAPI.getWelcomeMessage(user.brivasResellerRef);

            if (!welcomeMessage) {
                return res.status(200).json({
                    message: 'Welcome message not found'
                });
            }
            return res.status(200).json({ message: welcomeMessage });

        } catch (error) {
            console.error('Getting welcome message error:', error);
            return res.status(500).json({
                message: 'Server error'
            });
        }

    },
    getUserBalance: async (req, res) => {
        try {
            const user =  await User.findByPk(req.user.id);
            if (!user) {
                return res.status(401).json({
                    message: 'User balance not found'
                });
            }

            return res.status(200).json({ 
                // code: "ok",
                message: "User balance fetched successfuly", 
                balance: user.balance 
            });

        } catch (error) {
            console.error('Getting user balance error:', error);
            return res.status(500).json({
                message: 'Server error'
            });
        }
    },

    // GET user account summary
    getAccountSummary: async (req, res) => {

    }
}

module.exports = dashboardController;