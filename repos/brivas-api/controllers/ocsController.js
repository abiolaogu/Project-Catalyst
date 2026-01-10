const fetch = require('node-fetch');

const catchAsync = require('../helpers/catchAsync');
const AppError = require('../helpers/appError');
const P = require('../helpers/params');
const { pExCheck, pInCheck } = require('../helpers/utils');

exports.registerClient = async (client) => {
  return await fetch(`http://${process.env.OCS_HOST}:${process.env.OCS_PORT}/serviceInventoryManagement/v2/service`, {
    method: 'POST',
    headers: { 'Authorization': `Basic ${Buffer.from(`${process.env.OCS_USERNAME}:${process.env.OCS_PASSWORD}`).toString('base64')}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      serviceCharacteristic: [
        {
          name: 'serviceIdentity',
          value: client,
        },
        {
          name: 'acctSessionInterval',
          value: 60
        },
        {
          name: 'sessionTimeout',
          value: 3600
        },
        {
          name: 'multisession',
          valueType: 'boolean',
          value: 'off',
        }
      ],
      state: 'active',
    }),
  });
};

exports.assignClientToProduct = async (planName, client) => {
  return await fetch(`http://${process.env.OCS_HOST}:${process.env.OCS_PORT}/productInventoryManagement/v2/product`, {
    method: 'POST',
    headers: { 'Authorization': `Basic ${Buffer.from(`${process.env.OCS_USERNAME}:${process.env.OCS_PASSWORD}`).toString('base64')}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      productOffering: {
        id: planName,
      },
      realizingService: [
        {
          id: client,
        }
      ]
    }),
  });
};

exports.topupClient = catchAsync(async (req, res, next) => {
  // console.log('ocsController', ':::', 'topupClient', ':::', 'req.body', req.body);
  const missing = pExCheck(req.body, [P.client, P.plan_id, P.units, P.amount]);
  if (missing.length != 0) return next(new AppError(400, 'Missing fields.'));

  const get = await fetch(`http://${process.env.OCS_HOST}:${process.env.OCS_PORT}/productInventoryManagement/v2/product/${req.body[P.plan_id]}`, {
    headers: { 'Authorization': `Basic ${Buffer.from(`${process.env.OCS_USERNAME}:${process.env.OCS_PASSWORD}`).toString('base64')}` },
  });
  // console.log('ocsController', ':::', 'topupClient', ':::', 'get.status', ':::', get.status);
  if (get.status != 200) return next(new AppError(400, 'Plan lookup error'));
  const json = await get.json();
  // console.log('ocsController', ':::', 'topupClient', ':::', 'json', ':::', json);
  if (json?.realizingService[0]?.id != req.body[P.client]) return next(new AppError(400, 'Invalid client'));

  const post = await fetch(`http://${process.env.OCS_HOST}:${process.env.OCS_PORT}/balanceManagement/v1/balanceAdjustment`, {
    method: 'POST',
    headers: { 'Authorization': `Basic ${Buffer.from(`${process.env.OCS_USERNAME}:${process.env.OCS_PASSWORD}`).toString('base64')}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      amount: {
        units: req.body[P.units],
        amount: req.body[P.amount],
      },
      product: {
        id: req.body[P.plan_id]
      }
    }),
  });
  // console.log('ocsController', ':::', 'topupClient', ':::', 'post.status', post.status);
  if (post.status != 204) return next(new AppError(400, 'Balance topup error'));

  res.status(200).json({ status: 'success', msg: 'Balance topped up' });
});

exports.getClientBalance = catchAsync(async (req, res, next) => {
  // console.log('getClientBalance 1', req.body);
  const missing = pExCheck(req.body, [P.client, P.plan_id]);
  if (missing.length != 0) return next(new AppError(400, 'Missing fields.'));

  const get = await fetch(`http://${process.env.OCS_HOST}:${process.env.OCS_PORT}/productInventoryManagement/v2/product/${req.body[P.plan_id]}`, {
    headers: { 'Authorization': `Basic ${Buffer.from(`${process.env.OCS_USERNAME}:${process.env.OCS_PASSWORD}`).toString('base64')}` },
  });
  // console.log('getClientBalance 2', get.status);
  if (get.status != 200) return next(new AppError(400, 'Plan lookup error'));
  const json = await get.json();
  if (json?.realizingService[0]?.id != req.body[P.client]) return next(new AppError(400, 'Invalid client'));

  res.status(200).json({ status: 'success', msg: 'Balance fetched', data: json.balance });
});

exports.getProducts = catchAsync(async (req, res, next) => {
  const resp = await fetch(`http://${process.env.OCS_HOST}:${process.env.OCS_PORT}/productInventoryManagement/v2/product`, {
    headers: { 'Authorization': `Basic ${Buffer.from(`${process.env.OCS_USERNAME}:${process.env.OCS_PASSWORD}`).toString('base64')}` },
  });
  const json = await resp.json();
  res.status(200).json({ status: 'success', msg: 'Products listed', data: json });
});

exports.getProduct = catchAsync(async (req, res, next) => {
  const resp = await fetch(`http://${process.env.OCS_HOST}:${process.env.OCS_PORT}/productInventoryManagement/v2/product/${req.params.id}`, {
    headers: { 'Authorization': `Basic ${Buffer.from(`${process.env.OCS_USERNAME}:${process.env.OCS_PASSWORD}`).toString('base64')}` },
  });
  const json = await resp.json();
  res.status(200).json({ status: 'success', msg: 'Product fetched', data: json });
});

exports.createProduct = catchAsync(async (req, res, next) => {
  const missing = pExCheck(req.body, [P.offering_id, P.service_id]);
  if (missing.length != 0) return next(new AppError(400, 'Missing fields.'));

  // const resp = await fetch(`http://${process.env.OCS_HOST}:${process.env.OCS_PORT}/productInventoryManagement/v2/product/${req.params.id}`, {
  //   method: 'POST',
  //   headers: { 'Authorization': `Basic ${Buffer.from(`${process.env.OCS_USERNAME}:${process.env.OCS_PASSWORD}`).toString('base64')}` },
  //   body: JSON.stringify({
  //     productOffering: {
  //       id: req.body[P.offering_id]
  //     },
  //     realizingService: [
  //       {
  //         id: req.body[P.service_id]
  //       }
  //     ]
  //   }),
  // });
  // const json = await resp.json();
  res.status(200).json({ status: 'success', msg: 'Product created', data: 'json' });
});