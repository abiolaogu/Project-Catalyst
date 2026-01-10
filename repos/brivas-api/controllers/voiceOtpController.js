const { verifyVoiceOtpRecord, getCallSid, createVoiceOtpRecord, getVoiceOtpRecord, updateCallStatus, createApp, updateSpecApp, getUserAppBySlug, rowCountForService, getVoiceOtpHistory } = require('../db/base/query'); 
require('dotenv').config();
const fetch = require('node-fetch')
const catchAsync = require('../helpers/catchAsync');
const AppError = require('../helpers/appError');
const { getNumFromPool } = require('../db/numpool/numPoolQuery');
const { doCall } = require('../helpers/cronJobs');
const { CALL_STATUS, CALLBACKS, APP_TYPES, PAGE_FETCH_LIMIT } = require('../helpers/consts');
const P = require('../helpers/params');
const { pInCheck, pExCheck } = require('../helpers/utils');
const { VoiceOtpSettingValidator } = require('../helpers/validator');

const slug = APP_TYPES.VOICE_OTP;

exports.send = catchAsync(async (req, res, next) => {
    const { phoneNumber } = req.body;
    const accountId = req?.user?.id;

    if (!phoneNumber) {
        return next(new AppError(400, 'Phone number is required'));
    }

    const { result: caller } = await getNumFromPool();
    if (!caller) {
        return next(new AppError(500, 'No available numbers to make call'));
    }

    // // To check if the caller number has been used before
    // const existingCaller  = await voice_otp.findOne({
    //     where: {
    //         number: caller.number
    //     }
    // });
    // if (existingCaller) {
    //     return next(new AppError(400, 'This caller number has already been used'));
    // }

    // console.log('Initiating voice OTP call:', {
    //     from: caller.number,
    //     to: phoneNumber,
    //     callback: CALLBACKS.VOICE_OTP.url,
    //     appId:  CALLBACKS.VOICE_OTP.app_id
    // });

    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    let callResponse;

    try {
        callResponse = await doCall(
            caller.number, 
            phoneNumber, 
            CALLBACKS.VOICE_OTP.url,
            CALLBACKS.VOICE_OTP.app_id
        );

        // Convert response to text and print for debugging
        const responseText = typeof callResponse === 'string' 
            ? callResponse 
            : JSON.stringify(callResponse);    

        // console.log('Call Response:', { callResponse, responseText });   
 
        // if (!callSid) {
        //     throw new Error('CallSid not found in the response');
        // }
        const date = new Date().toISOString().split('T')[0];
        const deliveryTime = new Date();

        const otpRecord = await createVoiceOtpRecord(accountId, caller.number, phoneNumber, otp, callResponse.sid, date, deliveryTime);
        if(!otpRecord){
            throw new Error('Failed to create voice OTP record');
        }
        // await voice_otp.create({
        //     accountId,
        //     source: caller.number,  
        //     phoneNumber,
        //     otp: otp,
        //     callSid: callResponse.sid,
        //     date: new Date().toISOString().split('T')[0],
        //     deliveryTime: new Date()
        // });

        res.status(200).json({
            status: 'success',
            msg: 'Voice OTP initiated',
            data: {
                callResponse
                // voiceOtpRecord,
            }
        });

    } catch (error) {
        console.error('Voice OTP Error:', {
            error: error,
            response: callResponse,
            from: caller.number,
            to: phoneNumber
        });

        return next(new AppError(500, 'Failed to initiate voice OTP call'));
    }
});


exports.verify = catchAsync(async (req, res, next) => {
    const { phoneNumber, otp } = req.body;
    const accountId = req?.user?.id;

    if (!phoneNumber || !otp) {
        return next(new AppError(400, 'Phone number and OTP are required'));
    }

    const otpRecord = await verifyVoiceOtpRecord(accountId, phoneNumber, otp);

    if (!otpRecord) {
        return next(new AppError(400, 'Invalid OTP'));
    }

    await otpRecord.update({ status: 'verified' });

    res.status(200).json({
        status: 'success',
        msg: 'OTP verified successfully'
    });
});

exports.callback = catchAsync(async (req, res, next) => {
    console.log('Voice OTP Callback Request:', req.body);
    res.status(200).json({"msg":"OK"})
    const { source, destination, CallSid, CallStatus, To, From } = req.body;

    // Direct OTP lookup case
    if (source && destination && CallSid && !CallStatus) {
        console.log('Processing direct OTP lookup: ', { CallSid, source, destination });
        
        try {
            const otpRecord = await getVoiceOtpRecord(CallSid, source, destination);

            if (!otpRecord) {
                // console.log('No OTP record found for:', { source, destination });
                console.log("OTP record not found:::", CallSid, source, destination)
                // commented this out because it's a callback
                // return next(new AppError(404, "OTP record not found"))
                // return res.status(404).json({ 
                //     status: 'error',
                //     message: 'OTP record not found',
                //     data: { source, destination }
                // });
            }

            // Create an object with separate key-value pairs for each OTP digit
            const otpDigits = {};
            otpRecord.otp.split('').forEach((digit, index) => {
                otpDigits[`otp${index + 1}`] = digit;
            });
            // const otpArray = otpRecord.otp.split('');

            console.log('Successfully retrieved OTP for:', { CallSid, source, destination });
            await otpRecord.update({ status: CALL_STATUS.ANSWERED });
            return res.status(200).json({
                ...otpDigits
            });
        } catch (error) {
            console.error('Error during direct OTP lookup:', error);
            return next(new AppError(500, 'Failed to retrieve OTP'))
            // return res.status(500).json({
            //     status: 'error',
            //     message: 'Failed to retrieve OTP',
            //     error: error.message
            // });
        }
    }

    // Regular call status handling
    try {
        const otpRecord = await getCallSid(CallSid);

        if (!otpRecord) {
            // console.error('No OTP record found:', { CallSid });
            return next(new AppError(404, 'OTP record not found'))
            // return res.status(404).json({ error: 'OTP record not found' });
        }

        await updateCallStatus(CallSid, CallStatus);

        if (CallStatus === CALL_STATUS.FAILED) {
            console.log('Call failed, retrying...');
            const { result: caller } = await getNumFromPool();
            if (!caller) {
                
                return next(new AppError(400, 'No available numbers to retry call'))
                // return res.status(500).json({ error: 'No available numbers to retry call' });
            }

            const retryResponse = await doCall(
                caller.number,
                To,
                CALLBACKS.VOICE_OTP.url,
                CALLBACKS.VOICE_OTP.app_id
            );

            console.log('Retry Call Response:', retryResponse);
        }

        // return res.status(200).json({ message: 'Call status updated' });
    } catch (error) {
        console.error('Callback processing error:', error);
        return next(new AppError(500, "Internal server error"))
        // return res.status(500).json({ error: 'Internal server error' });
    }
});

exports.setupVoiceOtp = catchAsync(async(req, res, next) => {
    const user_id = req?.user?.id;
    
    const not_required = pInCheck(req?.body, [P.webhook]);
    if (not_required?.length > 0) {
        return next(new AppError(400, `Not required: ${not_required?.toLocaleString()}`));
    }
    
    const valid_ = VoiceOtpSettingValidator.validate(req?.body);
    if (valid_?.error) {
        return next(new AppError(400, valid_?.error?.message.replace(/['"]/g, '')));
    }
    
    const exists = req?.user?.user_apps?.filter(item => {return item.slug == slug});
    
    if (exists?.length > 0) {
        return next(new AppError(400, `${slug.toUpperCase()} already setup`));
    }
    
    const body = {
        webhook: req?.body?.webhook,
        slug,
        accountId: user_id
    };
    
    await createApp(body);
    return res.status(200).json({ "msg": "Service Enabled", status: "success" });
});

exports.updateVoiceOtpService = catchAsync(async(req, res, next) => {
    const user_id = req?.user?.id;
    
    const not_required = pInCheck(req?.body, [P.webhook]);
    
    if (not_required?.length > 0) {
        return next(new AppError(400, `Not required: ${not_required?.toLocaleString()}`));
    }
    
    const valid_ = VoiceOtpSettingValidator.validate(req.body);
    if (valid_?.error) {
        return next(new AppError(400, valid_?.error?.message));
    }
    
    const update = await updateSpecApp(user_id, slug, req?.body);
    
    if (!update[0]) {
        return next(new AppError(304, "No update made"));
    }
    
    return res.status(200).json({ "status": "success", "msg": "Webhook updated" });
});

exports.getVoiceOtpSetting = catchAsync(async(req, res, next) => {
    const user_id = req?.user?.id;
    const app = await getUserAppBySlug(user_id, slug);
    
    if (!app) {
        return next(new AppError(404, " "))
    }
    
    return res.status(200).json({ 
        status: "success", 
        msg: "Voice OTP details found", 
        data: app 
    });
});

exports.history = catchAsync(async (req, res, next) => {
    const { id } = req?.user;
    const { page, start, status } = req?.query;
    let query = `accountId = '${id}'`;

    if (start) {
        const startTime = new Date(new Date(start).setHours(0, 59, 60)).toISOString();
        query = query + ` AND DATE_FORMAT(date, '%Y-%m-%d') > '${startTime}'`;
    }
    
    if (status) {
        query = query + ` AND status='${status}'`;
    }

    let skip = 0;

    if (page) {
        skip = (Number(page) - 1) * PAGE_FETCH_LIMIT;
    }

    const history = await getVoiceOtpHistory(query, PAGE_FETCH_LIMIT, skip);
    
    if (history.length < 1) {    
        return next(new AppError(404, "No history found"));
    }
    
    return res.status(200).json({
        status: "success", 
        msg: "Fetched history successfully",
        data: history, 
    });
});

exports.performanceMetricPercentages = catchAsync(async (req, res, next) => {
    const id = req?.user?.id;
    let { span } = req?.query;

    if (!span) {
        span = 7;
    }
    
    const startTime = new Date();
    const stopTime = new Date(new Date().setDate(startTime.getDate() - span));
    
    let default_query = `WHERE accountId = '${id}' AND DATE_FORMAT(date, '%Y-%m-%d') > '${stopTime.toISOString().split("T")[0]}' AND DATE_FORMAT(date, '%Y-%m-%d') < '${startTime.toISOString().split("T")[0]}'`;
    
    const promises = [rowCountForService("voice_otps", default_query)];

    const delivered_query = default_query + ` AND (status="answered" OR status="completed")`;
    promises.push(rowCountForService("voice_otps", delivered_query));

    const pending_query = default_query + ` AND status="initiated"`;
    promises.push(rowCountForService("voice_otps", pending_query));

    const failed_query = default_query + ` AND status="failed"`;
    promises.push(rowCountForService("voice_otps", failed_query));

    const [all, delivered, pending, failed] = await Promise.allSettled(promises);

    const data = {
        delivered: delivered.value[0].count ? (delivered.value[0].count/all.value[0].count) * 100 : 0.0,
        pending: pending.value[0].count ? (pending.value[0].count/all.value[0].count) * 100 : 0.0,
        failed: failed.value[0].count ? (failed.value[0].count/all.value[0].count) * 100 : 0.0
    };
    
    const index_data = {
        delivered: delivered.value[0].count ?? 0.0,
        pending: pending.value[0].count ?? 0.0,
        failed: failed.value[0].count ?? 0.0,
        total: all.value[0].count
    };

    return res.status(200).json({
        status: "success",
        msg: "Performance metrics fetched successfully", 
        data: {
            percentages: data, 
            index: index_data
        }
    });
});



// const { verifyVoiceOtpRecord, getCallSid, createVoiceOtpRecord, getVoiceOtpRecord, updateCallStatus } = require('../db/base/query'); 
// require('dotenv').config();
// const fetch = require('node-fetch')
// const catchAsync = require('../helpers/catchAsync');
// const AppError = require('../helpers/appError');
// const { getNumFromPool } = require('../db/numpool/numPoolQuery');
// const { doCall } = require('../helpers/cronJobs');
// const { CALL_STATUS, CALLBACKS} = require('../helpers/consts');

// exports.send = catchAsync(async (req, res, next) => {
//     const { phoneNumber } = req.body;
//     const accountId = req?.user?.id;

//     if (!phoneNumber) {
//         return next(new AppError(400, 'Phone number is required'));
//     }

//     const { result: caller } = await getNumFromPool();
//     if (!caller) {
//         return next(new AppError(500, 'No available numbers to make call'));
//     }

//     // // To check if the caller number has been used before
//     // const existingCaller  = await voice_otp.findOne({
//     //     where: {
//     //         number: caller.number
//     //     }
//     // });
//     // if (existingCaller) {
//     //     return next(new AppError(400, 'This caller number has already been used'));
//     // }

//     // console.log('Initiating voice OTP call:', {
//     //     from: caller.number,
//     //     to: phoneNumber,
//     //     callback: CALLBACKS.VOICE_OTP.url,
//     //     appId:  CALLBACKS.VOICE_OTP.app_id
//     // });

//     const otp = Math.floor(100000 + Math.random() * 900000).toString();
//     let callResponse;

//     try {
//         callResponse = await doCall(
//             caller.number, 
//             phoneNumber, 
//             CALLBACKS.VOICE_OTP.url,
//             CALLBACKS.VOICE_OTP.app_id
//         );

//         // Convert response to text and print for debugging
//         const responseText = typeof callResponse === 'string' 
//             ? callResponse 
//             : JSON.stringify(callResponse);    

//         // console.log('Call Response:', { callResponse, responseText });   
 
//         // if (!callSid) {
//         //     throw new Error('CallSid not found in the response');
//         // }
//         const date = new Date().toISOString().split('T')[0];
//         const deliveryTime = new Date();

//         const otpRecord = await createVoiceOtpRecord(accountId, caller.number, phoneNumber, otp, callResponse.sid, date, deliveryTime);
//         if(!otpRecord){
//             throw new Error('Failed to create voice OTP record');
//         }
//         // await voice_otp.create({
//         //     accountId,
//         //     source: caller.number,  
//         //     phoneNumber,
//         //     otp: otp,
//         //     callSid: callResponse.sid,
//         //     date: new Date().toISOString().split('T')[0],
//         //     deliveryTime: new Date()
//         // });

//         res.status(200).json({
//             status: 'success',
//             msg: 'Voice OTP initiated',
//             data: {
//                 callResponse
//                 // voiceOtpRecord,
//             }
//         });

//     } catch (error) {
//         console.error('Voice OTP Error:', {
//             error: error,
//             response: callResponse,
//             from: caller.number,
//             to: phoneNumber
//         });

//         return next(new AppError(500, 'Failed to initiate voice OTP call'));
//     }
// });


// exports.verify = catchAsync(async (req, res, next) => {
//     const { phoneNumber, otp } = req.body;
//     const accountId = req?.user?.id;

//     if (!phoneNumber || !otp) {
//         return next(new AppError(400, 'Phone number and OTP are required'));
//     }

//     const otpRecord = await verifyVoiceOtpRecord(accountId, phoneNumber, otp);

//     if (!otpRecord) {
//         return next(new AppError(400, 'Invalid OTP'));
//     }

//     await otpRecord.update({ status: 'verified' });

//     res.status(200).json({
//         status: 'success',
//         msg: 'OTP verified successfully'
//     });
// });

// exports.callback = catchAsync(async (req, res, next) => {
//     console.log('Voice OTP Callback Request:', req.body);
//     res.status(200).json({"msg":"OK"})
//     const { source, destination, CallSid, CallStatus, To, From } = req.body;

//     // Direct OTP lookup case
//     if (source && destination && CallSid && !CallStatus) {
//         console.log('Processing direct OTP lookup: ', { CallSid, source, destination });
        
//         try {
//             const otpRecord = await getVoiceOtpRecord(CallSid, source, destination);

//             if (!otpRecord) {
//                 // console.log('No OTP record found for:', { source, destination });
//                 console.log("OTP record not found:::", CallSid, source, destination)
//                 // commented this out because it's a callback
//                 // return next(new AppError(404, "OTP record not found"))
//                 // return res.status(404).json({ 
//                 //     status: 'error',
//                 //     message: 'OTP record not found',
//                 //     data: { source, destination }
//                 // });
//             }

//             // Create an object with separate key-value pairs for each OTP digit
//             const otpDigits = {};
//             otpRecord.otp.split('').forEach((digit, index) => {
//                 otpDigits[`otp${index + 1}`] = digit;
//             });
//             // const otpArray = otpRecord.otp.split('');

//             console.log('Successfully retrieved OTP for:', { CallSid, source, destination });
//             await otpRecord.update({ status: CALL_STATUS.ANSWERED });
//             return res.status(200).json({
//                 ...otpDigits
//             });
//         } catch (error) {
//             console.error('Error during direct OTP lookup:', error);
//             return next(new AppError(500, 'Failed to retrieve OTP'))
//             // return res.status(500).json({
//             //     status: 'error',
//             //     message: 'Failed to retrieve OTP',
//             //     error: error.message
//             // });
//         }
//     }

//     // Regular call status handling
//     try {
//         const otpRecord = await getCallSid(CallSid);

//         if (!otpRecord) {
//             // console.error('No OTP record found:', { CallSid });
//             return next(new AppError(404, 'OTP record not found'))
//             // return res.status(404).json({ error: 'OTP record not found' });
//         }

//         await updateCallStatus(CallSid, CallStatus);

//         if (CallStatus === CALL_STATUS.FAILED) {
//             console.log('Call failed, retrying...');
//             const { result: caller } = await getNumFromPool();
//             if (!caller) {
                
//                 return next(new AppError(400, 'No available numbers to retry call'))
//                 // return res.status(500).json({ error: 'No available numbers to retry call' });
//             }

//             const retryResponse = await doCall(
//                 caller.number,
//                 To,
//                 CALLBACKS.VOICE_OTP.url,
//                 CALLBACKS.VOICE_OTP.app_id
//             );

//             console.log('Retry Call Response:', retryResponse);
//         }

//         // return res.status(200).json({ message: 'Call status updated' });
//     } catch (error) {
//         console.error('Callback processing error:', error);
//         return next(new AppError(500, "Internal server error"))
//         // return res.status(500).json({ error: 'Internal server error' });
//     }
// });