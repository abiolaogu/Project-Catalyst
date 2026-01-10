const Helper = require('../utils/lib/helper');
const Validator = require('../utils/lib/validator');
const schedule = require('node-schedule');
const { Message } = require('../database/models/Message');
const { User } = require('../database/models/User');
const { Transaction } = require('../database/models/Transaction');
const { Op } = require('sequelize');

const messageController = {

    scheduleMessage: async (req, res) => {
        try {
            const { message, to, from, scheduleTime, type } = req.body;

            const currentTime = new Date(); 
            const scheduledDate = new Date(scheduleTime); 
            
            if (isNaN(scheduledDate.getTime())) {
                return res.status(400).json({ message: 'Invalid schedule time format' });
            }
            
            if (scheduledDate <= currentTime) {
                return res.status(400).json({ message: 'Schedule time must be in the future' });
            }

            if ( !message || !to || !from || !type ) {
                return res.status(400).json({ 
                    message: 'Validation error',
                    error:'Message recipient(s), type and senderId are required',
                });
            }
            const checkType = type.toLowerCase();
            
            if (checkType !== 'promotional' && checkType !== 'transactional') {
                return res.status(400).json({ message: 'Invalid type provided. Use transactional or promotional.' });
            } 
            
            let user = await User.findByPk(req.user.id);

            // Validate Sender Id
            const senderidValidation = await Helper.validateSenderId(from, user);

            if (!senderidValidation) {
                return res.status(400).json({ message: 'Invalid sender ID', });
            }
        
            // Validate input
            const { error } = Validator.validateScheduleMessageInput({ message, to, scheduleTime });
            if (error) {
                return res.status(400).json({
                    message: 'Validation error',
                    errors: error.details.map((err) => err.message),
                });
            }
    
            // Store the message in the database
            const scheduledMessage = await Message.create({
                message,
                recipients: to,
                sender: from,
                userId: req.user.id,
                scheduleTime: new Date(scheduleTime),
                status: 'pending',
                type: type.toLowerCase(),
            });

            // let singleMessageCost = 4.0; // ask for the real cost of messaging
            // let singleMessageCost = process.env.DEFAULT_SMS_PRICE || 4.0;
            const singleMessageCost = await Helper.getMessageCost(scheduledMessage.sender, scheduledMessage.type, user);

            const toArray = to.split(",");
            const count = toArray.length; 

            let newMessageCost =  singleMessageCost * count;

            if (user.balance < newMessageCost) {
                scheduledMessage.update({status: 'failed', description: "Insufficient balance"});
                return res.status(403).json({ message: 'Insufficient balance: You do not have enough credit to schedule this message.', cost: newMessageCost });
            }
            
            const uniqueId = req.user.brivasResellerRef;

            if (!uniqueId) {
                return res.status(400).json({
                    message: 'Invalid domain name or server error'
                });
            }

            // Schedule the message to be sent
            schedule.scheduleJob(new Date(scheduleTime), async () => {
                try {
                const sendResult = await Helper.sendBrivasMessage(user.domain, uniqueId, scheduledMessage);
                // if (sendResult == null) {
                //     scheduledMessage.update({status: 'failed', description: "Error while sending"});
                //     console.error('Failed to send scheduled message:');
                
                console.log(sendResult);
                if (sendResult.status != "success") {
                    scheduledMessage.update({status: 'failed', description: sendResult.message});
                    console.error('Failed to send scheduled message:', sendResult.message);
                } else {

                    scheduledMessage.update({status: 'success', senderId: sendResult.data.sid , description: "Message sent succesfully"});
                    user.update({balance: user.balance - newMessageCost});
                    let reference = Helper.generateRandomToken(6);
                    
                    await Transaction.create({
                        userId: user.id,
                        amount: newMessageCost,
                        reference: reference,
                        payment_channel: 'reseller template',
                        status: 'success',
                        type: 'debit',
                        description: "Message sent successfully",
                        callback_data: scheduledMessage
                    })
                    await scheduledMessage.update({
                        status: 'success',
                        senderId: sendResult.data.sid,
                    });
                }
                } catch (error) {
                console.error('Error sending scheduled message:', error.message);
                await scheduledMessage.update({ status: 'failed' });
                }
            });
    
            return res.status(200).json({
                message: 'Message scheduled successfully',
                data: scheduledMessage,
                cost: newMessageCost
            });
        } catch (error) {
          console.error('Error scheduling message:', error.message);
          return res.status(500).json({ message: 'Failed to schedule message' });
        }
    },

    sendMessage: async (req, res) => {
        try {
            const { message, to, from, type } = req.body;

            if ( !message || !to || !from || !type ) {
                return res.status(400).json({ 
                    message: 'Validation error',
                    error:'Message recipient(s) and senderId are required',
                });
            }
            const checkType = type.toLowerCase();
            
            if (checkType !== 'promotional' && checkType !== 'transactional') {
                return res.status(400).json({ message: 'Invalid type provided. Use transactional or promotional.' });
            }

            // Validate input
            const { error } = Validator.validateSendMessageInput({ message: message, to: to, from: from });
            
            
            if (error) {
                return res.status(400).json({
                    message: 'Validation error',
                    errors: error.details.map((err) => err.message),
                });
            }

            let user = await User.findByPk(req.user.id);
            

            // Validate Sender Id
            const senderidValidation = await Helper.validateSenderId(from, user);

            if (!senderidValidation) {
                return res.status(400).json({ message: 'Invalid sender ID', });
            }

            const newMessage = await Message.create({ 
                message: message,
                recipients: to, 
                sender: from,
                userId: user.id,
                type: type.toLowerCase(),
            });

            const uniqueId = user.brivasResellerRef

            if (!uniqueId) {
                return res.status(400).json({
                message: 'Invalid domain name or server error'
                });
            }

            // let singleMessageCost = process.env.DEFAULT_SMS_PRICE || 4.0;
            const singleMessageCost = await Helper.getMessageCost(newMessage.sender, newMessage.type, user);

            const toArray = to.split(",");
            const count = toArray.length; 

            let newMessageCost =  singleMessageCost * count;

            if (user.balance < newMessageCost) {
                newMessage.update({status: 'failed', description: "Insufficient balance"});
                return res.status(403).json({ message: 'Insufficient balance: You do not have enough credit to send this message.',  cost: newMessageCost });
            }

            const sendMessage = await Helper.sendBrivasMessage(user.domain, uniqueId, newMessage);

            // if (sendMessage == null) {
            //     newMessage.update({status: 'failed', description: "Error while sending"});
            //     console.error('Failed to send message:', 'Error while sending');
            // }

            if (sendMessage.status != "success") {
                newMessage.update({status: 'failed', description: sendMessage.message});
                console.error('Failed to send message:', 'Error while sending');
                return res.status(400).json({
                    error: "Error while sending",
                    message: sendMessage.message || 'Failed to send message'
                });
            }

            let reference = Helper.generateRandomToken(6);

            newMessage.update({status: 'success', senderId: sendMessage.data.sid , description: "Message sent succesfully"});
            user.update({balance: user.balance - newMessageCost});
            
            await Transaction.create({
                userId: user.id,
                amount: newMessageCost,
                reference: reference,
                payment_channel: 'reseller template',
                status: 'success',
                type: 'debit',
                description: "Message sent successfully",
                callback_data: newMessage
            })

            return res.status(200).json({ 
                message: 'Message sent successfully',
                cost: newMessageCost,
                data: {
                    message: sendMessage.msg, 
                    data: sendMessage.data
                }
            });

            // if (sendMessage) {
            //     newMessage.update({status: 'failed'});
            //     console.error('Failed to send message:', sendMessage);

            //     return res.status(400).json({
            //         message: 'Failed to send message',
            //         error: sendMessage
            //     });
            // }
        } catch (error) {
            console.error('Error sending message: ', error.message);
            return res.status(500).json({ message: 'Error sending message', error: error.message });
        }
    },

    getMessages: async (req, res) => {
        try {
            const page = parseInt(req.query.page) || 1; 
            const limit = parseInt(req.query.limit) || 10; 
            const offset = (page - 1) * limit; 
            const { rows: messages, count: total } = await Message.findAndCountAll({
              where: { userId: req.user.id }, limit: limit, offset: offset,
              order: [['createdAt', 'DESC']], // Sort by newest first
            });

            if (!messages) {
                return res.status(200).json({ message: 'No messages found' });
            }

            return res.status(200).json({
                message: 'Messages fetched successfully',
                messages: messages,
                pagination: {
                    totalMessages: total,
                    totalPages: Math.ceil(total / limit),
                    currentPage: page,
                    perPage: limit
                }
            });
        } catch (error) {
            console.error('Error fetching messages', error.message);
            return res.status(500).json({ message: 'Failed to fetch messages' });
        }
    },

    getScheduledMessages: async (req, res) => {
        try {
            const page = parseInt(req.query.page) || 1; 
            const limit = parseInt(req.query.limit) || 10; 
            const offset = (page - 1) * limit; 
            const { rows: messages, count: total } = await Message.findAndCountAll({
                where: { 
                    userId: req.user.id, 
                    scheduleTime: { [Op.not]: null }
                },
                limit: limit, offset: offset,
                order: [['createdAt', 'DESC']], // Sort by newest first
            });

            if (!messages) {
                return res.status(404).json({ message: 'No messages found' });
            }

            return res.status(200).json({
                message: 'Scheduled Messages fetched successfully',
                data: messages,
                pagination: {
                    totalMessages: total,
                    totalPages: Math.ceil(total / limit),
                    currentPage: page,
                    perPage: limit
                }
            });

        } catch (error) {
            console.error('Error fetching messages', error.message);
            return res.status(500).json({ message: 'Failed to fetch messages' });
        }
    },

    getMessage: async (req, res) => {
        try {
            const message = await Message.findOne({ where: { id: req.params.id, userId: req.user.id } });

            if (!message) {
                return res.status(404).json({ message: 'Message not found' });
            }

            return res.status(200).json({
                message: 'Message fetched successfully',
                data: message
            });
        } catch (error) {
            console.error('Error fetching message', error.message);
            return res.status(500).json({ message: 'Failed to fetch message' });
        }
    },

    // getMessageWebhook: async (req, res)=> {

    // }
}


module.exports = messageController;