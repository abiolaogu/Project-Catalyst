const fetch = require('node-fetch');

const catchAsync = require('../helpers/catchAsync');

exports.callback = catchAsync(async (req, res, next) => {
  // res.sendStatus(200);
  console.log('socialController', 'callback', 'req.body', req?.body);
  if (req.body?.data?.connectionname == '') {
    const resp = await fetch('https://apiv2.unificationengine.com/v2/connection/add', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Basic ${Buffer.from(`d361c79d-bc11-4dd1-954d-959b868e72fc:9db84886-cb02-46ce-a54e-b9c98aa90484`).toString('base64')}`,
      },
      body: JSON.stringify({
        uri: `whatsappcloud://${req.body?.data?.receiveraddress}@whatsapp.com`,
        name: "BRIVAS_MESSAGING_WHATSAPP",
      }),
    });

    console.log('resp.status', resp.status);
    if (resp.status == 200) {
      const json = await resp.json();
      console.log('json', json);
    }
  }

  res.sendStatus(200);
});