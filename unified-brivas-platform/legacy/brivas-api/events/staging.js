const fetch = require('node-fetch');
const event = require('events');


class StagingEvent extends event.EventEmitter { }

const stagingEvent = new StagingEvent();

const sms_events = {
    promotional: 'promotional',
    transactional: "transactional",
    corporate: "corporate",
    mt: "mt",
    call: "call",
    tok9ja_sms: "tok9ja_sms"
};

const stage_url = `http://stage.brivas.io:3002`
async function make_request(path, body) {
    const url = `${stage_url}/${path}`
    try {
        fetch(url, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(body)
        })
    } catch (error) {
        console.log("error::::makerequestFunction::::", error)
    }

    // console.log("resp::::",await resp.text())
    // console.log("done delivered")
}

stagingEvent.on(sms_events.promotional, async (body) => {
    await make_request("smsc/dlr/bulk/promotional", body)
    // console.log("promotional event here")

});

stagingEvent.on(sms_events.transactional, async (body) => {
    await make_request("smsc/dlr/bulk/transactional", body)
    // console.log("tranactional event here")

});

stagingEvent.on(sms_events.corporate, async (body) => {
    await make_request("smsc/dlr/bulk/corporate", body)
    // console.log("corporate event here")

});

stagingEvent.on(sms_events.mt, async (body) => {
    await make_request("smsc/dlr/mt", body)
    // console.log("mt event here")

});

stagingEvent.on(sms_events.call, async (body) => {
    await make_request("flash-call/callback", body)
    // console.log("flashCall event here")
})

exports.stagingEvent = stagingEvent;
exports.sms_events = sms_events;