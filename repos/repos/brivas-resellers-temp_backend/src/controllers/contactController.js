const { Contact } = require('../database/models/Contact');
const { ContactGroup } = require('../database/models/ContactGroup');
const queries = require('../database/models/query');

const path = require("path"); 

const multer = require('multer');
const csvParser = require('csv-parser');
const fs = require('fs');
const upload = multer({ dest: 'uploads/' });

const contactController = {
    
    getDownloadTemplate: async(req, res) => {
        const filePath = path.join(__dirname, "..", "template", "contacts.csv");
            res.setHeader("Content-Disposition", "attachment; filename=contacts.csv");
            res.setHeader("Content-Type", "text/csv");
        res.download(filePath,  "contacts.csv", (err) => {
            if (err) {
                console.error("File download error:", err);
                res.status(500).send("Error downloading file");
            }
        });
    },

    // GET all contacts
    getContacts: async (req, res) => {
        try {
            const page = parseInt(req.query.page) || 1;
            const limit = parseInt(req.query.limit) || 5;
            const offset = (page - 1) * limit; 
    
            // Fetch paginated contacts
            const { contacts, total } = await queries.getContactsWithGroupName(req.user.id, limit, offset);
    
            if (!contacts || contacts.length === 0) {
                return res.status(200).json({ message: 'No contact found: Create new contact' });
            }
    
            return res.status(200).json({ 
                message: 'Contacts fetched successfully',
                contacts: contacts,
                pagination: {
                    totalContacts: total,
                    totalPages: Math.ceil(total / limit),
                    currentPage: page,
                    perPage: limit
                }
            });
        } catch (error) {
            console.error('Error fetching contacts:', error);
            return res.status(500).json({
                message: 'Server error: Error fetching contacts',
                error: error
            });
        }
    },
    

    // GET a single contact by ID
    getContactbyId:async (req, res) => {
        try {
            const contact = await Contact.findByPk(req.params.id, { where: { userId: req.user.id }});

            if (!contact) {
                return res.status(200).json({ message: 'Contact not found' });
            }

            return res.status(200).json({ 
                message: 'Contact fetched successfully',
                contact: contact
            });
        } catch (error) {
            console.error('Error fetching contact:', error);
            return res.status(500).json({
                message: 'Server error: Error fetching contact',
                error: error
            });
        }
    },

    // Add a new contact
    addContact: async (req, res) => {
        try {
            if (!req.body.number) {
                return res.status(400).json({ message: 'Contact number is required' });
            }
            const contact = await Contact.findOne({ where: { userId: req.user.id, number: req.body.number}});

            if (contact) {
                return res.status(404).json({ message: 'Contact already exists' });
            }

            const new_contact = await Contact.create({
                userId: req.user.id,
                name: req.body.name,
                number: req.body.number,
                customTag: req.body.customTag,
                contactGroup: req.body.contactGroup,
            })
            if (new_contact) {
                return res.status(201).json({
                    message: 'Contact added successfully',
                    contact: new_contact
                });
            } else {
                return res.status(400).json({
                    message: 'Failed to add contact. Try again'
                });
            }
        } catch (error) {
            console.error('Error adding new contact:', error);
            return res.status(500).json({
                message: 'Server error: Error adding new contact',
                error: error
            });
        }
    },

    // Add bulk contacts
    // addBulkContact: async (req, res) => {
    //     try {
    //         if (!Array.isArray(req.body.contacts)) {
    //             return res.status(400).json({ message: 'Contacts must be an array' });
    //         }

    //         const contacts = req.body.contacts.map(contact => {
    //             if (!contact.number) {
    //                 return { error: 'Contact number is required' };
    //             }
    //             return Contact.findOne({ where: { userId: req.user.id, number: contact.number}});
    //         });

    //         const existingContacts = await Promise.all(contacts);

    //         existingContacts.forEach(contact => {
    //             if (contact) {
    //                 return { error: 'Contact already exists' };
    //             }
    //         });
    
    //         const new_contacts = await Promise.all(req.body.contacts.map(contact => {
    //             return Contact.create({
    //                 userId: req.user.id,
    //                 name: contact.name,
    //                 number: contact.number,
    //                 customTag: contact.customTag,
    //                 contactGroup: contact.contactGroup,
    //             });
    //         }));

    //         if (new_contacts.some(contact => contact.error)) {
    //             return res.status(400).json({
    //                 message: 'Failed to add bulk contacts. Some contacts already exist',
    //                 contacts: new_contacts.filter(contact => contact.error)
    //             });

    //         } else {
    //             return res.status(201).json({
    //                 message: 'Bulk contacts added successfully',
    //                 contacts: new_contacts
    //             });
    //         }

    //     } catch (error) {
    //         console.error('Error adding bulk contacts:', error);
    //         return res.status(500).json({
    //             message: 'Server error: Error adding bulk contacts',
    //             error: error
    //         });
    //     }

    // },


    addBulkContactCSV: async (req, res) => {
        try {
            // Ensure a file was uploaded
            if (!req.file || !req.file.path) {
                return res.status(400).json({ error: "No file uploaded" });
            }
        
            // Validate file type
            if (!["text/csv", "application/vnd.ms-excel"].includes(req.file.mimetype)) {
                return res.status(400).json({ error: "Invalid file type. Please upload a CSV file." });
            }
      
          const contacts = [];
      
          // Read and parse CSV asynchronously
          await new Promise((resolve, reject) => {
            fs.createReadStream(req.file.path)
              .pipe(csvParser())
              .on("data", (row) => {
                if (row.name && row.number) {
                  contacts.push({
                    name: row.name.trim(),
                    number: row.number.trim(),
                    // customTag: row.customTag ? JSON.parse(row.customTag) : [],
                    // contactGroup: row.contactGroup ? JSON.parse(row.contactGroup) : [],
                  });
                }
              })
              .on("end", resolve)
              .on("error", reject);
          });
      
          // Delete the uploaded file after processing
          fs.promises.unlink(req.file.path).catch((err) => console.error("File deletion error:", err));
      
          // Validate parsed contacts
          if (contacts.length === 0) {
            return res.status(400).json({ message: "CSV file is empty or invalid" });
          }
      
          // Retrieve existing contacts in one query instead of multiple `findOne` calls
          const existingNumbers = new Set(
            (await Contact.findAll({
              where: { userId: req.user.id, number: contacts.map((c) => c.number) },
              attributes: ["number"],
            })).map((c) => c.number)
          );
      
          // Filter out existing contacts and prepare new ones for insertion
          const newContacts = contacts.filter((c) => !existingNumbers.has(c.number));
      
          if (newContacts.length === 0) {
            return res.status(400).json({ message: "All contacts already exist in the database" });
          }
      
          // Bulk insert new contacts
          await Contact.bulkCreate(
            newContacts.map((contact) => ({
              userId: req.user.id,
              name: contact.name,
              number: contact.number,
            //   customTag: contact.customTag,
            }))
          );
      
          return res.status(201).json({
            message: "Bulk contacts added successfully",
            addedCount: newContacts.length,
          });
        } catch (error) {
          console.error("Error adding bulk contacts:", error);
          return res.status(500).json({ message: "Server error", error });
        }
    },

    // Edit an existing contact
    editContact: async (req, res) => {
        try {
            const contact = await Contact.findByPk(req.params.id, { where: { userId: req.user.id }});
            if (!contact) {
                return res.status(404).json({ message: 'Contact not found' });
            }
            const update = await contact.update(req.body);

            if (update) {
                return res.status(200).json({
                    message: 'Contact updated successfully',
                    contact: contact
                });
            } else {
                return res.status(400).json({
                    message: 'Failed to update contact. Try again'
                });
            }

            
        } catch (error) {
            console.error('Error updating contact:', error);
            return res.status(500).json({
                message: 'Server error: Error updating contact',
                error: error
            });
        }
    },

    // Delete a contact
    deleteContact: async (req, res) => {
        try {
            const contact = await Contact.findByPk(req.params.id, { where: { userId: req.user.id }});

            if (!contact) {
                return res.status(404).json({ message: 'Contact not found' });
            }
            const deleteContact = await Contact.destroy({ where: { id: req.params.id,} });

            if (deleteContact) {
                return res.status(200).json({
                    message: 'Contact deleted successfully',
                });
            } else {
                return res.status(400).json({
                    message: 'Failed to delete contact. Try again'
                });
            }
        } catch (error) {
            console.error('Error deleting contact:', error);
            return res.status(500).json({
                message: 'Server error: Error deleting contact',
                error: error
            });
        }
    },

    // Get all contact groups
    getContactGroups: async (req, res) => {
        try {
            const contacts = await  ContactGroup.findAll({ where: { userId: req.user.id }});

            if (!contacts) {
                return res.status(200).json({ message: 'No contact found: Add new contact group' });
            }

            return res.status(200).json({ 
                message: 'Contact Groups fetched successfully',
                contacts: contacts
            });
        } catch (error) {
            console.error('Error fetching contact group:', error);
            return res.status(500).json({
                message: 'Server error: Error fetching contact group',
                error: error
            });
        }
    },

    // create a new contact group
    addContactGroup: async (req, res) => {
        try {
            if (!req.body.groupName) {
                return res.status(400).json({ message: 'Group name is required' });
            }
            const contact_groups = await ContactGroup.findOne({ where: { userId: req.user.id, groupName: req.body.groupName}});

            if (contact_groups) {
                return res.status(404).json({ message: 'Contact Group already exists' });
            }

            const new_group = await ContactGroup.create({
                userId: req.user.id,
                groupName: req.body.groupName,
                customTag: req.body.customTag,
            })
            if (new_group) {
                return res.status(201).json({
                    message: 'Contact Group added successfully',
                    contact_group: new_group
                });
            } else {
                return res.status(400).json({
                    message: 'Failed to add contact group. Try again'
                });
            }
        } catch (error) {
            console.error('Error adding new contact group:', error);
            return res.status(500).json({
                message: 'Server error: Error adding new contact group',
                error: error
            });
        }
    },

    // edit an existing contact group
    editContactGroup: async (req, res) => {
        try {
            // if (!req.body.contactIds || req.body.contactIds.length === 0) {
            //     return res.status(400).json({ message: 'Contact ID needs to be selected' });
            // }
            const contact_group = await ContactGroup.findByPk(req.params.id, { where: { userId: req.user.id }});

            if (!contact_group) {
                return res.status(404).json({ message: 'Contact Group not found' });
            }
            const update = await contact_group.update(req.body);

            if (update) {
                return res.status(200).json({
                    message: 'Contact Group updated successfully',
                    contact_group: contact_group
                });
            } else {
                return res.status(400).json({
                    message: 'Failed to update contact group. Try again'
                });
            }
            
        } catch (error) {
            console.error('Error updating contact group:', error);
            return res.status(500).json({
                message: 'Server error: Error updating contact group',
                error: error
            });
        }
    },
}


module.exports = contactController;