const { SenderId } = require('../database/models/SenderId');
const { User } = require('../database/models/User');
const Helper = require('../utils/lib/helper');


const senderIDController = {

    addSenderId: async (req, res) => {
      try {
        const { senderId, type, setDefault } = req.body;
        // if (!req.doc_uploaded){
        //   return res.status(400).json({ message: 'Please upload the necessary documents' });
        // }
        if (!senderId ) {
          return res.status(400).json({ message: 'SenderId is required' });
        }
        if (senderId.length > 11 ||!senderId.match(/^[a-zA-Z0-9]+$/)) {
          return res.status(400).json({ message: 'SenderId should be alphanumeric and less than or equal to 11 characters long' });
        }
        const duplicated = await SenderId.findOne({ 
          where: { 
            // userId: req.user.id,
            senderId: senderId, 
            // userId: req.user.id,
            type:type,
            // status: "approved", 
            // mnoStatus: "approved" 
          }
        });

        if (duplicated){
          return res.status(400).json({ message: "Duplicated sender id: This Sender is already associated with a user"});
        }

        switch (req.body?.type.toLowerCase()) {
          case "transactional":
            if (!req.files.uploadedCAC && !req.files.uploadedRegulatory) {
              return res.status(400).json({ message: 'Please upload your CAC certificate and Regulatory documents' });
            }            
            break;
          case "promotional":
            if (!req.files.uploadedCAC) {
              return res.status(400).json({ message: 'Please upload your CAC certificate document' });
            }
            break;
          default:
            return res.status(400).json({ message: 'Invalid type provided. Use transactional or promotional.' });
        }

        const newSenderID = await SenderId.create({
          senderId,
          type: type.toLowerCase(),
          uploadedCAC:  req.body.docs.uploadedCAC, 
          uploadedRegulatory: req.body.docs.uploadedRegulatory, 
          uploadedDocument: req.body.docs.uploadedDocument,
          setDefault,
          userId: req.user.id,
          slug: senderId.toLowerCase()
        });

        if (!newSenderID) {
          return res.status(404).json({ error: 'Could not add' });
        }

        return res.status(200).json({
          message: 'Sender ID request successfully',
          senderId: newSenderID
        });
      } catch (error) {
        console.error('Error requesting sender ID:', error);
        return res.status(500).json({ error: 'Internal server error: Error requesting sender ID' });
      }
    },
    getSenderIds: async (req, res) => {
        try {
          const page = parseInt(req.query.page) || 1; 
          const limit = parseInt(req.query.limit) || 10; 
          const offset = (page - 1) * limit; 
          const { rows: sender, count: total } = await SenderId.findAndCountAll({
            where: {userId: req.user.id},
            attributes: ['id', 'senderId', 'type', 'status', 'mnoStatus', 'description', 'setDefault' ],
            limit: limit, offset: offset,
            order: [['createdAt', 'DESC']], // Sort by newest first
          });

          if (sender.length == 0) {
            return res.status(404).json({ error: 'No SenderId found' });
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
          console.error('Error fetching user sender IDs:', error);
          return res.status(500).json({ error: 'Internal server error: Error fetching SenderId sender IDs' });
        }
    },
    getSenderIdById: async (req, res) => {
        try {
          const senderId = await SenderId.findOne({
            where: { id: req.params.id, userId: req.user.id },
            attributes: ['senderId', 'type', 'status', 'mnoStatus', 'description', 'setDefault', 'uploadedCAC', 'uploadedDocument', 'uploadedRegulatory' ],
          });
          if (!senderId) {
            return res.status(404).json({ error: 'SenderId not found' });
          }
          return res.status(200).json({
            message: 'Sender ID fetched successfully',
            senderId: senderId
          });
        } catch (error) {
          console.error('Error fetching user sender ID:', error);
          return res.status(500).json({ error: 'Internal server error: Error fetching SenderId sender ID' });
        }
    },
    getApprovedSenderIds : async (req, res) => {
      try {
        const user = await User.findByPk(req.user.id);

        const senders = await SenderId.findAll({ 
          where: { userId: req.user.id, status: 'approved' },
          attributes: ['senderId', 'status', 'id', 'type'],
        });
        
        const freeSenders = await Helper.getFreeSender(user.domain, user.brivasResellerRef);
        
        const mergedSenders = [
          ...senders,
          ...freeSenders.map(freeSender => ({
            senderId: freeSender.sender, // Rename 'sender' to 'senderId' for consistency
            status: freeSender.status,
            id: freeSender.id,
            type: freeSender.type
          }))
        ];

        return res.status(200).json({
          message: 'Approved Sender IDs fetched successfully',
          senderIds: mergedSenders,
        });
      } catch (error) {
        console.error('Error fetching user approved sender IDs:', error);
        return res.status(500).json({ error: 'Internal server error: Error fetching SenderId approved sender IDs' });
      }
    },

    editSenderId: async (req, res) => {
        try {
          const { senderIds } = req.body;

          const updatedUser = await SenderId.update(
            { senderIds },
            { where: { id: req.user.id } }
          );

          if (!updatedUser) {
            return res.status(404).json({ error: 'SenderId not found' });
          }

          return res.status(200).json({
            message: 'Sender ID updated successfully',
            senderId: updatedUser.senderIds
          });
        } catch (error) {
          console.error('Error updating user sender ID:', error);
          return res.status(500).json({ error: 'Internal server error: Error updating SenderId sender ID' });
        }
    },

    deleteSenderId: async (req, res) => {
        try {
          const { senderIds } = req.body;

          const updatedUser = await SenderId.update(
            { senderIds },
            { where: { id: req.user.id } }
          );

          if (!updatedUser) {
            return res.status(404).json({ error: 'SenderId not found' });
          }

          return res.status(200).json({
            message: 'Sender ID deleted successfully',
            senderId: updatedUser.senderIds
          });
        } catch (error) {
          console.error('Error deleting user sender ID:', error);
          return res.status(500).json({ error: 'Internal server error: Error deleting SenderId sender ID' });
        }
    }
}

module.exports = senderIDController;