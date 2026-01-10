const { User } = require('../database/models/User');
const { Transaction } = require('../database/models/Transaction');
const Mailer = require('../utils/lib/mailer');
const bcrypt = require('bcrypt');

const settingsController = {

    // GET user profile information
    getProfile: async (req, res) => {
        try {
          const userProfile = await User.findByPk(req.user.id, {
            attributes: ['firstName','lastName', 'email', 'phoneNumber', 'dateOfBirth', 'profileImage'], 
          });
          if (!userProfile) {
            console.error("Error: User not found");
            return res.status(404).json({ error: 'Invalid credentials' }); 
          }
          return res.status(200).json({
            message: 'User Profile fetched successfully',
            Profile: userProfile
          });
        } catch (error) {
          console.error('Error fetching user profile:', error);
          return res.status(500).json({ error: 'Internal server error: Error fetching User profile' });
        }
    },
    

    // Edit user profile information
    editProfile: async (req, res) => {
        try {
          if ( req.body.email ) {
            return res.status(400).json({ error: 'You cannot change your email address. Contact your administrator'});
          }
          const userProfile = await User.findByPk(req.user.id);

          if (!userProfile) {
            return res.status(404).json({ error: 'User Profile not found' });
          }
          let imagePath = userProfile.profileImage;

          if(req.file){
            console.log(req.file);
            if (!['image/jpeg', 'image/png'].includes(req.file.mimetype)) {
              return res.status(400).json({ error: "Invalid file type. Please upload a PNG/JPEG file." });
            }
            imagePath = `${process.env.APP_URL}${process.env.ROUTE_PREFIX}/${req.file.path}`;
          } 

          const update = await userProfile.update({
            firstName: req.body.firstName,
            lastName: req.body.lastName,
            phoneNumber: req.body.phoneNumber,
            dateOfBirth: req.body.dateOfBirth,
            profileImage: imagePath,
          });
          const profile = await User.findByPk(req.user.id, {
            attributes: ['firstName','lastName', 'email', 'phoneNumber', 'dateOfBirth', 'profileImage'], 
          });
          if(update){
            return res.status(200).json({
              message: 'Profile updated successfully',
              profile: profile
            });
          } else {
            return res.status(400).json({
                message: 'Failed to update User Profile'
            });
          }
        } catch (error) {
            console.error('Error updating user profile:', error);
            return res.status(500).json({ error: 'Internal server error: Error updating User profile', message: error });
        }
    },

    // Change user password
    changePassword: async (req, res) => {
        try {
          const { currentPassword, newPassword, confirmNewPassword } = req.body;

          if (!currentPassword || !newPassword || !confirmNewPassword) {
            return res.status(400).json({ error: 'All fields are required' });
          }
          const user = await User.findByPk(req.user.id);

          const currentPassMatch = await bcrypt.compare(currentPassword, user.password);
          
          if (!currentPassMatch) {
            return res.status(400).json({ error: 'Current password is incorrect.' });
          }

          if (newPassword !== confirmNewPassword) {
            return res.status(400).json({ error: 'New passwords do not match' });
          }

          // const hashedPassword = await bcrypt.hash(newPassword, 10);

          await user.update({ password: newPassword });

          await Mailer.newPasswordConfirmation(user.domain, user.brivasResellerRef, user.email);
            
          return res.status(200).json({ message: 'Password changed successfully and confirmation email sent.' });
        } catch (error) {
          console.error('Error changing password:', error);
          return res.status(500).json({ error: 'Internal server error: Error changing password' });
        }  
    },

    //GET user invoices information
    getInvoices: async (req, res) => {
    },

    // GET user transactions information
    getTransactions: async (req, res) => {
      try {
        const page = parseInt(req.query.page) || 1; 
        const limit = parseInt(req.query.limit) || 10; 
        const offset = (page - 1) * limit; 
        const { rows: transactions, count: total } = await Transaction.findAndCountAll({
          where: { userId: req.user.id }, 
          attributes: ['id', 'uniqueID', 'reference', 'amount', 'type', 'status', 'description', 'createdAt',],
          limit: limit, offset: offset,
          order: [['createdAt', 'DESC']], // Sort by newest first
        });

        if (!transactions) {
          return res.status(404).json({ error: 'User transactions not found' });
        }

        return res.status(200).json({
          message: 'User transactions fetched successfully',
          transactions: transactions,
          pagination: {
            totalMessages: total,
            totalPages: Math.ceil(total / limit),
            currentPage: page,
            perPage: limit
          }
        });

      } catch (error) {
        console.error('Error fetching user transactions:', error);
        return res.status(500).json({ error: 'Internal server error: Error fetching User transactions' });
      }   
    }, 

    // GET user transactions information details by id 
    getTransactionById: async (req, res) => {
      try {
        const transaction = await Transaction.findOne({ 
          where: { userId: req.user.id, id: req.params.id }, 
          attributes: ['id', 'uniqueID', 'reference', 'amount', 'type', 'status', 'description', 'createdAt',]  
        });

        if (!transaction) {
          return res.status(404).json({ error: 'User transaction not found' });
        }

        return res.status(200).json({
          message: 'User transaction fetched successfully',
          transaction: transaction
        });

      } catch (error) {
        console.error('Error fetching user transaction:', error);
        return res.status(500).json({ error: 'Internal server error: Error fetching User transaction' });
      }   
    }

}


module.exports = settingsController;