const catchAsync = require('../helpers/catchAsync');

exports._9mobile = catchAsync(async (req, res, next) => {
  res.sendStatus(200);
  console.log(req.body);
});

exports.airtelCPNotification = catchAsync(async (req, res, next) => {
  res.sendStatus(200);
  console.log(req.body);
});

exports.mtnSmsMo = catchAsync(async (req, res, next) => {

  res.status(200).json({ status: 'success' });
  // console.log(req.params.slug, 'mtnSmsMo', req.body);
});

exports.mtnSmsMoDlr = catchAsync(async (req, res, next) => {
  // res.sendStatus(200);
  console.log(req.params.slug, 'mtnSmsMoDlr', req.body);
  // await fetch('https://webhook.site/3d6590ca-43fc-4658-917c-e32deba1590b', {
  //   method: 'POST',
  //   headers: { 'Content-Type': 'application/json' },
  //   body: JSON.stringify(req.body),
  // });
  res.sendStatus(200);
});

exports.mtnUssdMo = catchAsync(async (req, res, next) => {
  res.sendStatus(200);
  console.log(req.params.slug, 'mtnUssdMo', req.body);
});

exports.mtnUssdMt = catchAsync(async (req, res, next) => {
  res.sendStatus(200);
  console.log(req.params.slug, 'mtnUssdMt', req.body);
});
