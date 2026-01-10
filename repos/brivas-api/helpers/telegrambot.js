const TelegramBot = require("node-telegram-bot-api");
const P = require("./params");
const fs = require("fs");
const { validateCallAgent, updateCallAgent, getCallAgents, updateBankDetails } = require("../db/tok9ja/tok9jaPlusQuery");


var bot_token;

bot_token = process.env.BOT_TOKEN;

const bot = new TelegramBot(bot_token, { polling: false });

bot.on("message", async (msg) => {
    const chatId = msg.chat.id;
    const message = msg.text;

    // console.log(chatId, message)

    const msg_ = message?.trim() ?? ""
    if (msg_) {
        // const _id = user_id.trim()

        const query = {
            where: {
                uid: msg_.trim()
            },
            attributes: [P.uid, P.name],
        }
        const user = await validateCallAgent(query);

        if (user) {
            // console.log("chatId::::", chatId)
            await updateCallAgent({ where: { uid: msg_ } }, { tid: chatId })
            await bot.sendMessage(chatId, `Welcome onboard, your schedule will be sent by 12:10 am`);
        }
        const f = formatMessage(msg_)

        if (f) {

            const update = await updateBankDetails(`${chatId}`, f)

            if (update[0]) {
                await bot.sendMessage(chatId, "Your response has been recieved with thanks \nCheers, BillyRonks Team")
            }
        }

        await bot.sendMessage(chatId, `For any complaints, kindly message (no calls) 09070705037, and we will attend to them promptly.\n\nThank you for your understanding and cooperation.\nEnjoy the rest of your day!, \n\nRegards, BillyRonks Team`);


    }

});

function formatMessage(msg) {
    const reg = /: ?/
    const item = msg.split("\n")
    // console.log("item:::",item)
    try {
        let data = {
            bank: item[0].split(reg)[1].trim(),
            acc_number: item[1].split(reg)[1].trim(),
            acc_name: item[2].split(reg)[1].trim()
        }

        return data
    } catch (error) {
        return {}
    }
}

async function sendTelegramMsg(chatId, msg) {
    try {
        await bot.sendMessage(chatId, msg);
    } catch (error) {

    }
}

async function sendTelegramDoc(chatId, filePath, caption, fileName) {
    fs.readFile(filePath, async (err, data) => {
        if (data) {
            await bot.sendDocument(chatId, filePath, { caption: caption, }, { filename: fileName });
            return false
            // try {
            //     await bot.sendDocument(chatId, filePath, { caption: "Weekly call schedule",  }, { filename: `Weekly Schedule.pdf` });
            //     console.log('finished');
            // }catch(error){
            //     console.log('"""""""""""""""""""""""""""""""""""""""""finished"""""""""""""""""""""""""""""""""""""""""');
            //     console.log(error.message)
            //     console.log('"""""""""""""""""""""""""""""""""""""""""finished"""""""""""""""""""""""""""""""""""""""""');
            //     setTimeout(async ()=>{
            //         await bot.sendDocument(chatId, filePath, { caption: "Weekly call schedule",  }, { filename: `Weekly Schedule.pdf` });
            //     }, 15000 )
            // }
            // fs.unlink(filePath, async (err) => {
            //     if (err) {
            //         console.log(`no file  found ${filePath}`)
            //     }
            // });
        }
        if (err) {
            err.message
            console.log(`Something went wrong ${filePath}`)
            return true
        }
    },
    )
}



exports.sendTelegramImage = async (chatId, url) => {
    try {
        await bot.sendDocument(chatId, url);
        console.log('Sent to', chatId);
    } catch (error) {
        console.log('sendTelegramImage', error.message);
    }
}

async function sendDisclaimer() {
    const agents = await getCallAgents({}, ["tid"])
    // await bot.sendMessage("-1002103923048", `Good day agent, \nDo ensure that calls are made on the days they are scheduled as seen in your weekly schedule.\nMaking calls not for those days in question would be dropped and wouldn't be counted. \nAlso, the credits given to each number will only be enough for the week.`);
    agents.forEach(async (agent) => {
        await bot.sendMessage(agent.tid, `Good day agent, \nDo ensure that calls are made on the days they are scheduled as seen in your weekly schedule.\nMaking calls not for those days in question would be dropped and wouldn't be counted. \nAlso, the credits given to each number will only be enough for the week.`);
    })
}

module.exports = {
    sendTelegramDoc,
    sendTelegramMsg
}

