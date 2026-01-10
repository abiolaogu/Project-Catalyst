const { User } = require('../database/models/User');
const { Transaction } = require('../database/models/Transaction');
const { SenderId } = require('../database/models/SenderId');
const Helper = require('../utils/lib/helper');
const queries = require('../database/models/query');

const fs = require('fs');
const axios = require('axios');
const FormData = require('form-data');

const brivas_url = process.env.BRIVAS_URL;

const externalController = {

    getUsers: async (req, res) => {
        try {
            const { account_id } = req.body;

            if (!account_id) {
                return res.status(400).json({ message: 'Account ID is required' });
            }
            const page = parseInt(req.query.page) || 1; 
            const limit = parseInt(req.query.limit) || 10; 
            const offset = (page - 1) * limit; 
            const { rows: users, count: total } = await User.findAndCountAll({
                where : { brivasResellerRef : account_id }, limit: limit, offset: offset,
                attributes: ['id', 'firstName', 'lastName', 'email', 'phoneNumber', 'balance', 'isVerified', 'isActive', 'createdAt'],
                order: [['createdAt', 'DESC']], // Sort by newest first
            });
            
            if(users.length <= 0) {
                return res.status(200).json({ message: 'No users found' });
            }
            
            return res.status(200).json({ 
                message: 'Users fetched successfully', 
                users: users,  
                pagination: {
                    totalUsers: total,
                    totalPages: Math.ceil(total / limit),
                    currentPage: page,
                    perPage: limit
                }
            });

        } catch (error) {
            console.error('Error getting users:', error);
            return res.status(500).json({ message: 'Server error while fetching users' });
        }
    },

    getUserByID: async (req, res) => {
        try {
            const { account_id } = req.body;

            if (!account_id) {
                return res.status(400).json({ message: 'Account ID is required' });
            }

            const user = await User.findOne({  
                where : { brivasResellerRef : account_id, id : req.params.id},  
                attributes: ['id', 'firstName', 'lastName', 'email', 'phoneNumber', 'balance', 'isVerified', 'isActive', 'lastLogin'] 
            });

            if (!user) {
                console.error("Error: User not found")
                return res.status(404).json({ message: 'Invalid credentials'}) //"User not found" });
            }
            
            return res.status(200).json({ message: 'User fetched successfully', user: user });

        } catch (error) {
            console.error('Error getting user:', error);
            return res.status(500).json({ message: 'Server error while fetching user' });
        }
    },

    blacklistUser: async (req, res) => {
        try {
            const { account_id } = req.body;
            const userID = req.params.id;

            if (!account_id || !userID) {
                return res.status(400).json({ message: 'Account ID are required' });
            }
            const user = await User.findOne({  
                where : { brivasResellerRef : account_id, id : userID}, 
                attributes: ['id', 'firstName', 'lastName', 'email', 'phoneNumber', 'balance', 'isVerified', 'isActive', 'lastLogin'] 
            });

            if (!user) {
                console.error("Error: User not found")
                return res.status(404).json({ message: 'Invalid credentials'}) //"User not found" });
            }

            await user.update(
                { isActive: false },
            );

            return res.status(200).json({ message: 'User blacklisted successfully', user });

        } catch (error) {
            console.error('Error blacklisting user:', error);
            return res.status(500).json({ message: 'Server error while blacklisting user' });
        }
    },
    unblacklistUser: async (req, res) => {
        try {
            const { account_id } = req.body;
            const userID = req.params.id;

            if (!account_id || !userID) {
                return res.status(400).json({ message: 'Account ID are required' });
            }
            const user = await User.findOne({  
                where : { brivasResellerRef : account_id, id : userID},
                attributes: ['id', 'firstName', 'lastName', 'email', 'phoneNumber', 'balance', 'isVerified', 'isActive', 'lastLogin'] 
            });

            if (!user) {
                console.error('User not found')
                return res.status(404).json({ message: 'Invalid credentials'}) //"User not found" });
            }

            await user.update(
                { isActive: true },
            );

            return res.status(200).json({ message: 'User removed from blacklist successfully', user: user });

        } catch (error) {
            console.error('Error removing blacklisted user:', error);
            return res.status(500).json({ message: 'Server error while removing blacklist from user' });
        }
    },
    getAllSenderIds: async (req, res) => { 
        try{
            const { account_id } = req.body;

            if (!account_id) {
                return res.status(400).json({ message: 'Account ID is required' });
            }
            const approved = await queries.getApprovedSenderIds(account_id);
            const rejected = await queries.getRejectedSenderIds(account_id);
            const pending = await queries.getPendingSenderIds(account_id);
            const senderIds = await queries.getSenderIdsByAccount(account_id);
            // const senderIds = await SenderId.findAll();
    
            if (senderIds.length == 0) {
                return res.status(200).json({ error: 'No SenderId found' });
            }
            return res.status(200).json({
                message: 'Sender IDs fetched successfully',
                data: {
                    approved: approved.total,
                    rejected: rejected.total,
                    pending: pending.total,
                    total: approved.total + rejected.total + pending.total,
                    senderIds: senderIds
                }
            });
        } catch (e) {
            console.error('Error getting sender IDs:', e);
            return res.status(500).json({ message: 'Server error while fetching sender IDs', error: e.message });
        }
    },
    getSenderIds: async (req, res) => {
        try {
            const { account_id } = req.body;
            const user_id = req.params.id;

            if (!account_id) {
                return res.status(400).json({ message: 'Account ID is required' });
            }

            const userProfile = await User.findOne({  
                where : { brivasResellerRef : account_id, id : user_id}
            });
            
            if (!userProfile) {
                console.error('User not found')
                return res.status(404).json({ message: 'Invalid credentials'}) //"User not found" });
            }
            const page = parseInt(req.query.page) || 1; 
            const limit = parseInt(req.query.limit) || 10; 
            const offset = (page - 1) * limit; 
            const { rows: sender, count: total } = await SenderId.findAndCountAll({
                where: { userId: user_id }, 
                attributes: ['id', 'senderId', 'type', 'uploadedCAC', 'uploadedRegulatory', 'uploadedDocument', 'status', 'mnoStatus', 'description', 'setDefault', 'createdAt' ],
                limit: limit, offset: offset,
                order: [['createdAt', 'DESC']], // Sort by newest first
            });
            
            if (sender.length == 0) {
                return res.status(200).json({ error: 'No SenderId found' });
            }
            return res.status(200).json({
                message: 'Sender IDs fetched successfully',
                senderIds: sender,
                pagination: {
                    totalSenderIds: total,
                    totalPages: Math.ceil(total / limit),
                    currentPage: page,
                    perPage: limit
                }
            });

        } catch (error) {
            console.error('Error getting sender ID:', error);
            return res.status(500).json({ message: 'Server error while fetching sender ID' });
        }
        
    },
    getSenderId: async (req, res) => {
        try {
            const { account_id } = req.body;
            const senderId = req.params.id;

            if (!account_id) {
                return res.status(400).json({ message: 'Account ID is required' });
            }

            const sender = await SenderId.findOne({ 
                where: { id: senderId}, 
                attributes: ['id', 'senderId', 'type', 'uploadedCAC', 'uploadedRegulatory', 'uploadedDocument', 'status', 'mnoStatus', 'description', 'setDefault' ],
            });

            if (!sender) {
                return res.status(404).json({ error: 'SenderId not found' });
            }
            return res.status(200).json({
                message: 'Sender ID fetched successfully',
                senderId:{
                    sender,
                    docs: {
                        cac: sender.uploadedCAC.path == undefined ? null : `${process.env.APP_URL}${process.env.ROUTE_PREFIX}/${sender.uploadedCAC.path}`,
                        license: sender.uploadedRegulatory.path == undefined ? null : `${process.env.APP_URL}${process.env.ROUTE_PREFIX}/${sender.uploadedRegulatory.path}`,
                        others: sender.uploadedDocument.path == undefined ? null : `${process.env.APP_URL}${process.env.ROUTE_PREFIX}/${sender.uploadedDocument.path}`,
                    }
                }
            });

        } catch (error) {
            console.error('Error getting sender ID details:', error);
            return res.status(500).json({ message: 'Server error while fetching sender ID' });
        }
    },
    updateSenderId: async (req, res) => {
        try {
            const { account_id, status, description } = req.body;
            const senderId = req.params.id;

            if (!account_id) {
                return res.status(400).json({ message: 'Account ID is required' });
            }

            const sender = await SenderId.findOne({ 
                where: { id: senderId}, 
                // attributes: ['senderId', 'type', 'status', 'mnoStatus', 'description', 'setDefault' ],
                attributes: ['id', 'senderId', 'type', 'uploadedCAC', 'uploadedRegulatory','uploadedDocument', 'status', 'mnoStatus', 'description', 'setDefault' ],
            });

            if (!sender) {
                return res.status(404).json({ error: 'SenderId not found' });
            }

            if(status != "approved" && status != "rejected"){
                return res.status(400).json({
                    error: 'Invalid status. Please provide either "approved" or "rejected".',
                });
            }
            
            await sender.update({ status: status, mnoStatus: status, description: description });

            return res.status(200).json({
                message: 'Sender ID updated successfully',
                senderId: sender
            });

        } catch (error) {
            console.error('Error updating sender ID:', error);
            return res.status(500).json({ message: 'Server error while updating sender ID' });
        }
    },

    forwardSenderId: async (req, res) => {
        try {
            const { account_id } = req.body;
            const senderId = req.params.id;
    
            if (!account_id) {
                return res.status(400).json({ message: 'Account ID is required' });
            }
    
            const sender = await SenderId.findOne({
                where: { id: senderId },
                attributes: ['userId','senderId', 'type', 'uploadedCAC', 'uploadedRegulatory', 'uploadedDocument', 'status', 'mnoStatus', 'description', 'setDefault']
            });
    
            if (!sender) {
                return res.status(404).json({ error: 'SenderId not found' });
            }
    
            const user = await User.findOne({ where: { id: sender.userId } });
    
            const reseller = await Helper.getResellerBrandTemplate(account_id, '');
            if (!reseller) {
                return res.status(404).json({ error: 'Reseller not found'});
            }
            const key = process.env.APP_ENV == "development" ? reseller.test_secret_key : reseller.live_secret_key
    
            let data = new FormData();
            data.append('sender', sender.senderId);
            data.append('type', sender.type);
            data.append('country', 'Nigeria');
            data.append('business_name', `${user.lastName} ${user.firstName}`);
            data.append('business_type', 'pending');
            data.append('sample_message', `Message from ${sender.senderId} test`);
    
            // Attach files if they exist
            if (sender.uploadedCAC) {
                const cacPath = sender.uploadedCAC.path ? sender.uploadedCAC.path : null;
                if (cacPath && fs.existsSync(cacPath)) {
                    data.append('cac', fs.createReadStream(cacPath));
                }
            }
    
            if (sender.uploadedRegulatory) {
                const licensePath = sender.uploadedRegulatory.path ? sender.uploadedRegulatory.path : null;
                if (licensePath && fs.existsSync(licensePath)) {
                    data.append('license', fs.createReadStream(licensePath));
                }
            }
    
            if (sender.uploadedDocument) {
                const othersPath = sender.uploadedDocument.path ? sender.uploadedDocument.path : null;
                if (othersPath && fs.existsSync(othersPath)) {
                    data.append('others', fs.createReadStream(othersPath));
                }
            }
    
            const options = {
                method: 'POST',
                url: `${brivas_url}/bulk-sms/sender-id/request`,
                headers: {
                    ...data.getHeaders(), 
                    Authorization: `Bearer ${key}`,
                },
                data
            };
            const response = await axios.request(options);

            return res.status(200).json({
                message: 'Sender ID forwarded successfully',
                response: response.data.msg,
                senderId: sender
            });
    
        } catch (error) {
            console.error('Error forwarding sender ID:', error.response.data);
            
            if (error.status == 400) {
                return res.status(error.status).json({ 
                    error: 'Server error while forwarding sender ID',
                    message: error.response.data.msg 
                });
            }
            return res.status(500).json({ message: 'Server error while forwarding sender ID', error: error.message });
        }
    },
    
    topUpUser: async (req, res) => {
        try {
            const { account_id, amount } = req.body;
            const userID = req.params.id;

            if (!userID) {
                return res.status(400).json({ message: 'User ID is required' });
            }
            if ( !amount) {
                return res.status(400).json({ message: 'Amount are required' });
            }
            if (!amount || typeof amount !== 'number' || amount <= 0) {
                return res.status(400).json({
                    error: 'Invalid amount. Please provide a positive number.',
                });
            }
            const user = await User.findOne( {  
                where : { brivasResellerRef : account_id, id: userID},  
                attributes: ['id', 'firstName', 'lastName', 'email', 'phoneNumber', 'isVerified', 'isActive', 'lastLogin', 'balance']  
            });

            if (!user) {
                console.error("Error: User not found")
                return res.status(404).json({ error: 'Invalid credentials' }); //User not found
            }

            let reference = Helper.generateRandomToken(10);

            const transaction = await Transaction.create({
                userId: user.id,
                amount: amount,
                reference: reference,
                payment_channel: 'brivas',
                status: 'success',
                type: 'credit',
                description: "Top up by Admin"
            })

            user.balance = parseFloat(user.balance) + parseFloat(amount);

            await user.save();
    
            return res.status(200).json({
                success: true,
                message: 'User topped up successfully',
                // data: {
                //     transaction: transaction.status,
                //     balance: user.balance
                // }
            });

        } catch(error) {
            console.error('Admin Topup Initialization:', error);
            return res.status(500).json({ message: 'Server error while Topping by admin' });
        }
    },

    getActivityLogs: async(req, res) => {
        try {
            const { account_id } = req.body;

            if (!account_id) {
                return res.status(400).json({ message: 'Account ID is required' });
            }
            const user = await User.findOne({  
                where : { brivasResellerRef : account_id, id: req.params.id },  
                attributes: ['id', 'firstName', 'lastName', 'email', 'phoneNumber', 'isVerified', 'isActive', 'lastLogin']  
            });

            if (!user) {
                console.error("Error: User not found")
                return res.status(404).json({ message: 'Invalid credentials' }) //"User not found" });
            }


            // Implement logic to fetch and return user activity logs
            // You can use a logging service or a local database for this purpose
            // const transactions = await Transaction.findAll({ where: { userId: user.id}});
            const transactions = await Transaction.findAll({ 
                where: { userId: user.id }, 
                attributes: ['id', 'uniqueID', 'reference', 'amount', 'type', 'status', 'description', 'createdAt',]  
            });

        
            return res.status(200).json({ 
                message: 'User activity logs fetched successfully', 
                logs: { transactions }
            });

        } catch(error) {
            console.error('Error fetching user activity logs:', error);
            return res.status(500).json({ message: 'Server error while fetching user activity logs' });
        }
    },

    setUserPrice: async(req, res) => {
        try {
            const { account_id, transactionalPrice, promotionalPrice } = req.body;
            const userID = req.params.id;

            if (!userID) {
                return res.status(400).json({ message: 'User ID is required' });
            }
            // if (!transactionalPrice || !promotionalPrice) {
            //     return res.status(400).json({ message: 'Prices are required' });
            // }
            // if (!transactionalPrice || typeof transactionalPrice!== 'number' || transactionalPrice <= 0 || !promotionalPrice || typeof promotionalPrice!== 'number' || promotionalPrice <= 0) {
            //     return res.status(400).json({
            //         error: 'Invalid price. Please provide a positive number.',
            //     });
            // }
            const user = await User.findOne({  
                where : { brivasResellerRef : account_id, id : userID},  
                attributes: ['id', 'firstName', 'lastName', 'email', 'phoneNumber', 'isVerified', 'isActive', 'lastLogin', 'balance', 'promotionalPrice', 'transactionalPrice']  
            });
            if (!user) {
                console.error("Error: User not found")
                return res.status(404).json({ error: 'Invalid credentials' }); // "User not found"
            }

            user.transactionalPrice = transactionalPrice;
            user.promotionalPrice = promotionalPrice;
            await user.save();

            return res.status(200).json({
                message: 'User price updated successfully',
                prices: {
                    transactionalPrice: user.transactionalPrice,
                    promotionalPrice: user.promotionalPrice
                }

            });

        }catch(err) {
            console.error('Error updating user price:', err);
            return res.status(500).json({ message: 'Server error while updating user price' });
        }
    },
}

module.exports = externalController;