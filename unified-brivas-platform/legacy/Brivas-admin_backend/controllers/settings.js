
// 1. platform preference
// 2. notification and alerts
// 3. security settings

const { fetchApps, createApps, findSpecApp, updateApp, createSettingDetail, fetchspecificSettings, fetchSettings, updateSettings } = require("../db/query/settings");
const catchAsync = require("../helpers/catchAsync");
const { success, generalError, notFound } = require("../helpers/statusCodes");
const P = require("../helpers/params")
const { genReference, createAccountID, genRandom, pExCheck, pInCheck } = require("../helpers/utils");

// platform preference

exports.fetchPlatformServiceSettings = catchAsync(async (req, res) => {
    const data = await fetchApps()

    return success(res, data, "Fetched")
})

exports.updatePlatformServiceSettings = catchAsync(async (req, res) => {
    const notRequired = pInCheck(req.body, [P.name, P.slug, P.isEnabled])

    if (notRequired.length > 0) {
        return generalError(res, `Invalid fields: ${notRequired.toLocaleString()}`)
    }

    const uid = req.params?.uid

    const specApp = findSpecApp(uid)
    if (!specApp) {
        return notFound(res, "Application not found to update.")
    }

    try {
        await updateApp(uid, req.body)
    } catch (error) {
        console.log("Error occured on update platform ====> ", error)
        return generalError(res, "Error occured on update platform")
    }

    return success(res, {}, "Updated successfully.")
})

exports.createPlatformServiceSettings = catchAsync(async (req, res) => {

    const missing = pExCheck(req.body, [P.name, P.slug])
    if (missing.length > 0) {
        return generalError(res, `Missing fields: ${missing.toLocaleString()}`)
    }

    const data = {
        uid: `APP-${genRandom(4)}`,
        ...req.body
    }

    try {
        await createApps(data)
    } catch (error) {
        console.log("Error on application creation ====> ", error)

        return
    }

    console.log("data:::", data)
    return success(res, {}, "Working")
})

//branding and whitelabel

exports.editDefaultDomaiin = catchAsync(async (req, res) => {

})

exports.fetchDefaultDomainSettings = catchAsync(async (req, res) => {

})


// Legal and compliance 
exports.fetchLegalAndCompliance = catchAsync(async (req, res) => {
    const name = "legalCompliance"

    const data = await fetchspecificSettings(name)

    const resp = data?.toJSON()

    return success(res, resp?.meta, "")
})

exports.updateLegalAndCompliance = catchAsync(async (req, res) => {
    const name = "legalCompliance"
    const notRequired = pInCheck(req.body, [P.term_of_service, P.privacy_policy, P.compliance])

    if(notRequired.length > 0){
        return generalError(res, `Invalid fields`)
    }

    const setting = await fetchspecificSettings(name)
    if(!setting){
        return notFound(res, "Setting not found")
    }

    let meta = setting?.toJSON()?.meta

    const items = [P.term_of_service, P.privacy_policy, P.compliance]

    items.forEach(item => {
        if(!req.body?.[item]){
            req.body[item] = meta?.[item] 
        }
    })

    // console.log("body ===>" , req.body)

    await updateSettings(name, req.body)
    
    return success(res, req.body , "")
})


exports.createASettingDetail = catchAsync(async (req, res) => {
    const missing = pExCheck(req.body, [P.name, P.meta])

    if (missing.length > 0) {
        return generalError(res, `Missing fields: ${missing.toLocaleString()}`)
    }

    const exists = await fetchspecificSettings(req.body.name)
    if (exists) {
        return generalError(res, "Settings to be created exists", {})
    }

    await createSettingDetail(req.body)

    return success(res, {}, "Created")
})