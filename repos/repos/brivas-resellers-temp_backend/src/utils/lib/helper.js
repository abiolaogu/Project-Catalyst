const crypto = require('crypto');
require('dotenv').config();
const { SenderId } = require('../../database/models/SenderId');

const axios = require('axios');
const brivas_url = process.env.BRIVAS_URL;

const Helper = {

  // Function to get unique id from Brivas using the domain name
  getUniqueIdFromBrivas: async (host) => {
    try {
      const options = {
        method: 'POST',
        url: `${brivas_url}/bulk-sms/reseller`,
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
          Authorization: `Bearer ${process.env.BRIVAS_TOKEN}`,
        },
        data: { domain: host }, 
      };
      
      const response = await axios.request(options);
      const { data } = response.data;
    
      if (!data) throw new Error(`No account found for Host: ${host}`);
    
      return  data.accountId;

    } catch (error) {
      console.error('Error fetching unique id of reseller from Brivas: ----- domain: ',host, error.message,);
      return null;
    }
  },

  // Function to get the Reseller brand information
  getResellerBrandTemplate: async (uniqueId, domain = null) => {
    if (!uniqueId) {
      console.error("Unique ID is required to fetch reseller brand template.");
      return null;
    }

    try {
      const options = {
        method: 'GET',
        url: `${brivas_url}/bulk-sms/reseller/${uniqueId}/template?domain=${domain}`,
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
          Authorization: `Bearer ${process.env.BRIVAS_TOKEN}`,
        },
      };
      
      const response = await axios.request(options);
      const reseller  = response.data.data;
      // const reseller = 

      if (!reseller) throw new Error(`No reseller template found for unique ID: ${uniqueId}`);
    
      return reseller ;

    } catch (error) {
      console.error('Error fetching Reseller template from Brivas API:', error.message);
      return null;
    }
  },

  // Function to generate a random token
  generateRandomToken: (length = 32) => {
    try {
      return crypto.randomBytes(length).toString('hex');
    } catch (error) {
      console.error('Error generating random token:', error.message);
      return null;
    }
  },

  // Function to send a message through Brivas API
  sendBrivasMessage: async (domain, uniqueid, newMessage) => {
    if (!newMessage?.message || !newMessage?.recipients) {
      console.error("Message and recipient are required to send a message.");
      return null;
    }

    try {
      const reseller = await Helper.getResellerBrandTemplate(uniqueid, domain);
      if (!reseller) {
        throw new Error('Failed to retrieve reseller information.');
      }
      const key = process.env.APP_ENV == "development" ? reseller.test_secret_key : reseller.live_secret_key
      const options = {
        method: 'POST',
        url: `${brivas_url}/bulk-sms/send`,
        headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json',
            // Authorization: `Bearer ${reseller.test_secret_key}`,
            Authorization: `Bearer ${key}`,
        },
        data: {
            to: newMessage.recipients,
            message: newMessage.message,
            from: newMessage.sender,
            type: newMessage.type,
            sid: newMessage.id,
        },
      };

      const response = await axios.request(options);
      console.log(response.data);
      return response.data;

    } catch (error) {
        console.error('Error sending message through Brivas:', error?.response?.status, error?.response?.data?.msg, 'Unknown status', error.message);
        return {
          message: error?.response?.data?.msg,
          status: error?.response?.status || 500,
        }
        // return null;
    }
  },

  getFreeSender: async (domain, uniqueId) => {    
    try {
      const reseller = await Helper.getResellerBrandTemplate(uniqueId, domain);
      if (!reseller) {
          throw new Error('Failed to retrieve reseller information.');
      }

      const key = process.env.APP_ENV == "development" ? reseller.test_secret_key : reseller.live_secret_key

      const options = {
        method: 'GET',
        url: `${brivas_url}/bulk-sms/reseller/sender-ids?isPublic=true`,
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
          Authorization: `Bearer ${key}`,
          // Authorization: `Bearer ${reseller.live_secret_key}`,
        },
      };
      
      const response = await axios.request(options);
      const senderIds = response.data.data;
    
      if (!senderIds || senderIds.length === 0) throw new Error(`No free sender IDs found.`);
    
      return senderIds;

    } catch (error) {
      console.error('Error fetching free sender IDs:', error.message);
      return null;
    }
  },

  getSubDomain: async (referer) => {
    try {
      // const referer = req.headers['referer'] || req.headers['referrer'];

      if (!referer) {
        return res.send('No referer provided');
      }
      const url = new URL(referer);
      
      const subdomain = url.host

      if (!subdomain) throw new Error(`No referer or domain to fetch from: ${referer}`);
    
      return subdomain;

    } catch (error) {
      console.error('Error fetching domain of user from: ', referer, error.message,);
      return null;
    }

  },

  getMessageCost: async (senderId, type, user) => {
    const DEFAULT_SMS_PRICE = parseFloat(process.env.DEFAULT_SMS_PRICE) || 4.0;
    const reseller = await Helper.getResellerBrandTemplate(user.domain, user.brivasResellerRef);

    
    // const sender = await SenderId.findOne({where: { senderId: senderId } });
    const senders = await SenderId.findAll({ 
      where: { userId: user.id },
      attributes: ['senderId', 'status', 'id', 'type'],
    });
    
    const freeSenders = await Helper.getFreeSender(user.domain, user.brivasResellerRef);
    
    const mergedSenders = [
      ...senders,
      ...freeSenders.map(freeSender => ({
        senderId: freeSender.sender,
        status: freeSender.status,
        id: freeSender.id,
        type: freeSender.type
      }))
    ];

    const foundSender = mergedSenders.find(sender => sender.senderId === senderId);
    
    if (!foundSender || foundSender === undefined) {
      return DEFAULT_SMS_PRICE;
    }

    const priceMap = {
      'transactional': user.transactionalPrice,
      'promotional': user.promotionalPrice
    };
    if (reseller){
      priceMap = {
        'transactional': reseller.transactionalSmsRate,
        'promotional': reseller.promotionalSmsRate
      };
    }
    const customPrice = priceMap[type];
    return (customPrice > 0) ? customPrice : DEFAULT_SMS_PRICE;
  },

  validateSenderId: async (senderId, user) => {
    const senders = await SenderId.findAll({ 
      where: { userId: user.id },
      attributes: ['senderId', 'status', 'id', 'type'],
    });
    
    const freeSenders = await Helper.getFreeSender(user.domain, user.brivasResellerRef);
    
    const mergedSenders = [
      ...senders,
      ...freeSenders.map(freeSender => ({
        senderId: freeSender.sender,
        status: freeSender.status,
        id: freeSender.id,
        type: freeSender.type
      }))
    ];

    const foundSender = mergedSenders.find(sender => sender.senderId === senderId);

    if (!foundSender || foundSender === undefined) {
      return false;
    }else{
      return true;
    }
  },

};

module.exports = Helper;