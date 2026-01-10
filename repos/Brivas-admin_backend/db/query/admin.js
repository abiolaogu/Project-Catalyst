// const { admin } = require("../models");

// exports.login_admin = async (email) => {
//     return await admin.findOne({
//         where: {
//             email: email
//         },
//         raw: true
//     })
// }

// exports.getAdmins = async (query, attributes) => {
//     const response = await admin.findAll({
//         where: query,
//         attributes: attributes,
//         raw: true
//     })
//     return response;
// }

// exports.createAdmin = async (query) => {
//     return await admin.create(query);
// }




const {Admin} = require("../model")

exports.login_admin = async (email) => {
    return await Admin.findOne({
        where: {
            email: email
        },
        raw: true
    })
}

exports.getAdmins = async (query, attributes) => {
    const response = await Admin.findAll({
        where: query,
        attributes: attributes,
        raw: true
    })
    return response;
}

exports.createAdmin = async (query) => {
    return await Admin.create(query);
}