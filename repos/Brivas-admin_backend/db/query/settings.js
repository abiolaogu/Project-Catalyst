const { APPS, Settings } = require("../model");
const P = require("../../helpers/params")

exports.fetchApps = async () => {
    return await APPS.findAll(
        {
            attributes: [P.name, P.uid, P.slug, P.isEnabled]
        }
    )
}

exports.createApps = async (data) => {
    return await APPS.create(data)
}

exports.updateApp = async (uid, update) => {
    return await APPS.update(update, { where: { uid } })
}

exports.findSpecApp = async (uid) => {
    return await APPS.findOne(
        {
            where: {
                uid
            },
            attributes: [P.name, P.uid, P.slug, P.isEnabled]
        }
    )
}

exports.fetchSettings = async (name) => {
    return await Settings.findAll({
        where: {
            name: name
        }
    })
}

exports.updateSettings = async (name, update) => {
    return await Settings.update({ meta: update }, { where: { name } })
}

exports.createSettingDetail = async (data) => {
    return await Settings.create(data)
}

exports.fetchspecificSettings = async (name) => {
    return await Settings.findOne({ where: { name } })
}