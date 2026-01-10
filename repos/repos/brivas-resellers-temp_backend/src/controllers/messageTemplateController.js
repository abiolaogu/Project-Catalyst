const { MessageTemplate } = require('../database/models/MessageTemplate');

const messageTemplateController = {
  
  // GET all messaging templates
  getTemplates: async (req, res) => {
    try {
      const page = parseInt(req.query.page) || 1; 
      const limit = parseInt(req.query.limit) || 10; 
      const offset = (page - 1) * limit; 
      const { rows: templates, count: total } = await MessageTemplate.findAndCountAll({
        where: { userId: req.user.id }, limit: limit, offset: offset,
        order: [['createdAt', 'DESC']], // Sort by newest first
      });

      if (templates.length === 0) {
        return res.status(200).json({ message: 'No message templates found: Create new messsge template' });
      }

      return res.status(200).json({
        message: 'Message templates fetched successfully',
        templates: templates,
        pagination: {
            totalTemplates: total,
            totalPages: Math.ceil(total / limit),
            currentPage: page,
            perPage: limit
        }
      });
    } catch (error) {
      console.error('Error fetching Templates:', error);
      return res.status(500).json({
        message: 'Server error: Error fetching templates',
        error: error.message
      });
    }
  },
      
  getTemplate: async (req, res) => {
    try {
      const messageTemplate = await MessageTemplate.findOne({ where: { userId: req.user.id, id: req.params.id } });
      if(!messageTemplate){
        return res.status(404).json({message: 'Message template not found'});
      }
      return res.status(200).json({
        message: 'Message template fetched successfully',
        messsage_template: messageTemplate
      });
    } catch (error) {
      console.error('Error fetching Template', error);
      return res.status(500).json({ 
        message: 'Server error: Error fetching Template',
        error: error.message
      });
    }
  },
      
  // Add a new messaging template
  addTemplate: async (req, res) => {
    const {title, content} = req.body;
    if (!title || !content) {
      return res.status(400).json({
        message: 'title and content field is required'
      });
    }
    try {
      const new_messageTemplate = await MessageTemplate.create({
        userId: req.user.id,
        title: title,
        content: content
      })
      if (new_messageTemplate){
        return res.status(201).json({
          message: 'Message template added successfully',
          Template: new_messageTemplate
        });
      } else {
        return res.status(400).json({
          message: 'Failed to add new Message Template.'
        });
      }
    } catch (error) {
      console.error('Error adding new Template', error);
      return res.status(500).json({ 
        message: 'Server error: Error adding new Template',
        error: error.message
      });
    }
  },

  // Edit an existing messaging template
  editTemplate: async (req, res) => {
    const {title, content} = req.body;
    if (!title || !content) {
      return res.status(400).json({
        message: 'title and content field is required'
      });
    }
    try {
      const messageTemplate = await MessageTemplate.findOne({ where: { userId: req.user.id, id: req.params.id } });
      if (!messageTemplate) {
        return res.status(404).json({ message: 'Message template not found' });
      }
      const update = await messageTemplate.update({title: title, content: content});

      if (update) {
          return res.status(200).json({
              message: 'Message template updated successfully',
              template: messageTemplate
          });
      } else {
          return res.status(400).json({
              message: 'Failed to update Message Template'
          });
      }
  } catch (error) {
      console.error('Error updating Template:', error);
      return res.status(500).json({
          message: 'Server error: Error updating template',
          error: error
      });
  }
  },

  // Delete a messaging template
  deleteTemplate: async (req, res) => {
    try {
      const messageTemplate = await MessageTemplate.findOne({ where: { userId: req.user.id, id: req.params.id } });
      if (!messageTemplate) {
          return res.status(404).json({ message: 'Message Template not found' });
      }
      const deleteTemplate = await MessageTemplate.destroy({ where: { id: req.params.id} });

      if (deleteTemplate) {
          return res.status(200).json({
              message: 'Message template deleted successfully',
          });
      } else {
          return res.status(400).json({
              message: 'Failed to delete message template'
          });
      }
  } catch (error) {
      console.error('Error deleting Template:', error);
      return res.status(500).json({
          message: 'Server error: Error deleting Template',
          error: error
      });
  }
  }

}

module.exports = messageTemplateController;