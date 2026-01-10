const { Message } = require('../database/models/Message');
const { User } = require('../database/models/User');
const { Transaction } = require('../database/models/Transaction');


const reportController = {
    
    // GET delivery report
    getDeliveryReport: async (req, res) => {
        try {
            const messages = await Message.findAll({
                where: {
                    userId: req.user.id,
                },
                attributes: ['id', 'senderId', 'recipients', 'message', 'description', 'status', 'updatedAt'],
            });

            const deliveredMessages = await Message.findAll({
                where: {
                    userId: req.user.id,
                    status: "success",
                },
                attributes: ['id', 'senderId', 'recipients', 'message', 'description', 'status', 'updatedAt'],
            });

            if (!messages) {
                return res.status(200).json({ message: 'No messages found: Message is empty' });
            }
            return res.status(200).json({
                message: 'Delivery report fetched successfully',
                report: {  allMessages: messages.length, delivered: deliveredMessages.length },
                messages: {  allMessages: messages, delivered: deliveredMessages }
            });

        } catch (error) {
            console.error('Error fetching delivery report:', error);
            return res.status(500).json({ message: 'Failed to fetch delivery report' });
        }

    },
    // GET cost analysis
    getCostAnalysis: async (req, res) => {
        try { 
            const user = await User.findByPk(req.user.id);
            const transactions = await Transaction.findAll({
                where: {
                    userId: req.user.id,
                },
                attributes: ['id', 'amount', 'reference', 'payment_channel', 'status', 'type', 'description', 'createdAt'],
            });
            const debitTransaction = await Transaction.findAll({
                where: {
                    userId: req.user.id,
                    type: 'debit',
                },
                attributes: ['id', 'amount', 'reference', 'payment_channel', 'status', 'type', 'description', 'createdAt'],
            });
            const creditTransaction = await Transaction.findAll({
                where: {
                    userId: req.user.id,
                    type: 'credit',
                },
                attributes: ['id', 'amount', 'reference', 'payment_channel', 'status', 'type', 'description', 'createdAt'],
            });

            if (!transactions) {
                return res.status(200).json({ message: 'No transactions found: Transaction is empty' });
            }

            let totalAmountSpent = 0.0;
            debitTransaction.forEach((transaction) => {
                totalAmountSpent += transaction.amount;
            });
            let totalAmountCredited = 0.0;
            creditTransaction.forEach((transaction) => {
                totalAmountCredited += transaction.amount;
            });

            return res.status(200).json({
                message: 'Cost analysis fetched successfully',
                // userBalance: user.balance,
                analysis: {
                    totalAmountSpent: parseFloat(totalAmountSpent),
                    totalAmountCredited: parseFloat(totalAmountCredited),
                    
                    totalTransactions: transactions.length,
                    debitTransactions: debitTransaction.length,
                    creditTransactions: creditTransaction.length,
                },

                transactions: transactions
            });

        } catch (error) {
            console.error('Error fetching cost analysis:', error);
            return res.status(500).json({ message: 'Failed to fetch cost analysis' });
        }
    },
    // GET usage report
    getUsage: async (req, res) => {

    }
// include: [{
//     model: User,
//     as: 'sender',
//     attributes: ['id', 'firstName', 'lastName', 'email'],
// }, {
//     model: User,
//     as: 'readBy',
//     attributes: ['id', 'firstName', 'lastName', 'email'],
// }, {
//     model: User,
//     as:'sentBy',
//     attributes: ['id', 'firstName', 'lastName', 'email'],
// }]

}


module.exports = reportController;