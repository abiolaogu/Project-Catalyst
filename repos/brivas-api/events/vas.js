// const event = require('events');
// const { pushServiceToZoho, getDateTime2, getDateTimeWithZone, getDateTimeWithIntl } = require('../helpers/utils');
// const { ZOHO_LAYOUT_IDS, ZOHO_SCHEMA_NAMES } = require('../helpers/consts');

// class VASEvents extends event.EventEmitter { }

// const vasEvent = new VASEvents();

// const VAS_EVENT_SUBSCRIBED = 'vasSubscription';

// vasEvent.on(VAS_EVENT_SUBSCRIBED, async (service) => {
//     // console.log('VAS_EVENT_SUBSCRIBED :::', service);
//     // Sample service
//     // {
//     //       startTime: '240605105642',
//     //       from: '2348106949217',
//     //       serviceId: '000000',
//     //       transactionId: '12677889909973',
//     //       amountCharged: 200,
//     //       mno: 'mtn',
//     //       serviceName: 'default'
//     // }
//     const timeArr = getDateTimeWithIntl().split(' ');
//     const dateArr = timeArr[0].replace(',', '').split('/');
//     const time = `${dateArr[2]}-${dateArr[1]}-${dateArr[0]}T${timeArr[1]}`
//     const data = [
//         {
//             Layout: {
//                 id: ZOHO_LAYOUT_IDS.VAS_SERVICE
//             },
//             Name: ZOHO_SCHEMA_NAMES.VAS_SERVICE,
//             Service_Name: service.serviceName,
//             Service_ID: service.serviceId,
//             MNO: service.mno,
//             MSISDN: service.from,
//             Transaction_ID: service.transactionId,
//             Amount: service.amountCharged,
//             Start_Time: service.startTime,
//             End_Time: service?.endTime,
//             Timestamp: time,
//         }
//     ];
//     const resp = await pushServiceToZoho(data);
// });

// exports.vasEvent = vasEvent;
// exports.VAS_EVENT_SUBSCRIBED = VAS_EVENT_SUBSCRIBED;