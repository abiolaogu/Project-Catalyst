const randtoken = require('rand-token');
const parseString = require('xml2js').parseString;

const catchAsync = require('../helpers/catchAsync');
const { createUSSDSession } = require('../db/base/query');

exports.callback = catchAsync(async (req, res, next) => {
  parseString(req.body, { trim: true }, async function (err, result) {
    if (err) return res.sendStatus(403);

    if (result['dialog']['$'].type == 'Begin' && result['dialog']['originationReference'][0]['$'].number && result['dialog']['processUnstructuredSSRequest_Request'][0]['$'].string) {
      const q = await createUSSDSession({
        code: result['dialog']['processUnstructuredSSRequest_Request'][0]['$'].string,
        uid: randtoken.uid(45),
        subscriber: result['dialog']['originationReference'][0]['$'].number,
      });
      console.log('Begin', q);
    } else if (result['dialog']['$'].type == 'Continue') {
      // const q = await createUSSDSession({
      //   code: result['dialog']['processUnstructuredSSRequest_Request'][0]['$'].string,
      //   uid: randtoken.uid(45),
      //   subscriber: result['dialog']['originationReference'][0]['$'].number,
      // });
      console.log('Continue');
    }
    // console.log('result', result['dialog']);
    // console.log('result 2', result['dialog']['originationReference']);
    // console.log('result 3', result['dialog']['originationReference'][0]);
    // console.log('result 4', result['dialog']['originationReference'][0]['$']);
    // console.log('result 5', result['dialog']['processUnstructuredSSRequest_Request']);
    res.sendStatus(200);

    // Hello World &#10; 1. Balance &#10; 2. Texts Remaining
    // const qq ={ msg: 'Welcome', fun: '', stages: [{ msg:'' }] };
    // const qq = [{ msg: 'Select language', options: }];
  });
});
