const { TEMPLATE_USERS } = require("../model");


exports.countTemplateUsers = async() =>{
    return await TEMPLATE_USERS.count({})
}