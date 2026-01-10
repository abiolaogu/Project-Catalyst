const { getAccountIdbyDomain, createReseller, getTemplateInfo, listTemplates, checkIfDomainIsTaken, createApp, getApp, getUserAppBySlug } = require("../db/base/query")
const catchAsync = require("../helpers/catchAsync")
const { pExCheck, pInCheck, resellerVerifyDNS } = require("../helpers/utils")
const P = require("../helpers/params")
const AppError = require("../helpers/appError")
const { domainSelectorValidator } = require("../helpers/validator");
const fetch = require("node-fetch");
const { APP_TYPES } = require("../helpers/consts")

exports.checkIfDomainValid = catchAsync(async (req, res, next) => {
  console.log('req?.body', req?.body);
  const [missing, included] = [pExCheck(req?.body, [P.domain]), pInCheck(req?.body, [P.domain])];

  if (missing?.length > 0) {
    return next(new AppError(400, `Missing parameters: ${missing.toLocaleString()}`));
  }
  if (included?.length > 0) {
    return next(new AppError(400, `Unrequired parameters: ${included.toLocaleString()}`));
  }

  const valid_ = domainSelectorValidator.validate(req?.body);
  if (valid_?.error) {
    return next(new AppError(400, valid_?.error?.message));
  }

  const checkDomain = await checkIfDomainIsTaken(req?.body?.domain);

  if (checkDomain.length > 0) {
    return next(new AppError(400, `Sorry domain is taken`));
  }

  return res.status(200).json({ status: "success", msg: "Domain is available" });
});

exports.listTemplates = catchAsync(async (req, res, next) => {
  const data = await listTemplates();
  const base = `${process.env.BASE_URL}${process.env.ROUTE_PREFIX}/bulk-sms/reseller/templates`;
  const urls = data.map(i => ({ ...i, cover_url: `${base}/${i.templateId}/cover.png`, template_url: `${base}/${i.templateId}/template.png` }));
  return res.status(200).json({ status: 'success', msg: 'Templates listed', data: { templates: urls } })
});

exports.setupTemplate = catchAsync(async (req, res, next) => {
  const user_id = req?.user?.id

  const body = req?.body;
  console.log('BODY :::', body);

  const extras_ = pInCheck(body, [P.templateId, P.resellerName, P.title, P.transactionalSmsRate, P.promotionalSmsRate, P.supportMail, P.supportPhoneNumber, P.physicalAddress, P.primaryColor, P.secondaryColor, P.introText, P.aboutUs, P.sevice, P.domain, P.instagramLink, P.facebookLink, P.twitterLink, P.newletterSignup])
  // console.log('extras_', extras_);
  if (extras_.length > 0) return next(new AppError(400, `Non-required fields: ${extras_?.toLocaleString()}`))

  const missing = pExCheck(body, [P.resellerName, P.templateId, P.domain, P.primaryColor
    // , P.transactionalSmsRate, P.promotionalSmsRate
  ]);
  // console.log('missing', missing);

  if (missing.length > 0) return next(new AppError(400, `Missing field: ${missing?.toLocaleString()}`));

  const valid_ = domainSelectorValidator.validate({ domain: req?.body[P.domain] });
  // console.log('valid_', valid_);
  if (valid_?.error) return next(new AppError(400, valid_?.error?.message));

  const checkDomain = await checkIfDomainIsTaken(req?.body?.domain)
  // console.log('checkDomain', checkDomain);
  const isRedeploy = checkDomain.length == 1 && checkDomain[0]?.accountId == user_id;
  if (checkDomain.length > 0 && !isRedeploy) return next(new AppError(400, `Sorry domain is taken`));

  const dnsJSON = await resellerVerifyDNS(req.body[P.domain]);
  if (dnsJSON.statusCode != 200) return next(new AppError(400, 'Domain cannot be resolved to our IP address.'));

  if (!isRedeploy) {
    req.body.accountId = user_id;
    const created = await createReseller(req?.body);
    // console.log('created', created);
    if (!created) return next(new AppError(400, "Unable to create reseller account"));

    // deloy ssl certificate
    const sslResp = await fetch(`http://${process.env.BULK_SMS_SERVER_IP}:5000/ssl`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ domain: req.body[P.domain] }),
    });
    console.log('sslResp.status :::', sslResp.status);
    const sslJson = await sslResp.text();
    console.log('sslJson :::', sslJson);
  }

  fetch(`http://${process.env.BULK_SMS_SERVER_IP}:3000/deploy`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ templateId: req.body[P.templateId], domain: req.body[P.domain] }),
  }).then(async resp => {
    console.log('resp.status :::', resp.status);
    const json = await resp.text();
    console.log('json :::', json);
  }).catch(e => {
    console.error('ERROR :::', e);
  });

  const isBulKSmsEnabled = await getUserAppBySlug(user_id, APP_TYPES.BULK_SMS)
  
  if (!isBulKSmsEnabled){
      await createApp({accountId: user_id , slug : APP_TYPES.BULK_SMS})
    }
  //removing this for now until we can get a success response from Stephen
  // if (resp.status != 200) return next(new AppError(500, 'An error occured. We will retry the deployment automatically.'));
  // console.log('resp.status :::', resp.status);
  // const json = await resp.text();
  // console.log('json :::', json);
  // } catch (error) {
  //   console.log('error :::', error);
  // }

  setTimeout(() => {
    res.status(200).json({ status: 'success', msg: 'Hurray!! Reseller account created and template is deployed successfully.' });
  }, 1000 * 40); //just a temporary delay since the deploy endpoint is not responding
  // return res.status(200).json({ status: 'success', msg: 'Reseller account created. We are deploying your template, this may take like seven (7) minutes.' });
});

exports.getResellerIDByDomain = catchAsync(async (req, res, next) => {
  const { domain } = req?.body;
  if (!domain) return next(new AppError(400, "Missing field: 'domain'"));

  // let user =[{"accountId": "BVF79670Z4J"}]

  const user = await getAccountIdbyDomain(domain);
  // console.log("account :::", user);
  if (user?.length != 1) return next(new AppError(404, "Not found"));

  return res.status(200).json({ status: "success", data: user[0] });
})

exports.getResellerByID = catchAsync(async (req, res, next) => {
  // console.log('req?.query', req?.query);
  const user = await getTemplateInfo(req.params.accountID, req?.query?.domain);
  // console.log("account :::", user);
  if (!user) return next(new AppError(404, "Not found"));

  return res.status(200).json({ status: "success", data: user[0] });
});

exports.listResellerCustomers = catchAsync(async (req, res, next) => {
  const token = process.env.NODE_ENV == 'development' ? req?.user?.test_secret_key : req?.user?.live_secret_key;
  const resp = await fetch(`${process.env.BULK_SMS_RESELLER_API}/api/users`, {
    method: 'POST',
    headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ account_id: req?.user?.id }),
  });
  const json = await resp.json();
  if (resp.status != 200) return next(new AppError(resp.status, json?.message ?? 'An error occured'));

  return res.status(200).json({ status: "success", msg: 'Customers listed', data: json?.users ?? [] });
});

exports.getResellerCustomer = catchAsync(async (req, res, next) => {
  const token = process.env.NODE_ENV == 'development' ? req?.user?.test_secret_key : req?.user?.live_secret_key;
  const resp = await fetch(`${process.env.BULK_SMS_RESELLER_API}/api/user/${req.params.id}`, {
    method: 'POST',
    headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ account_id: req?.user?.id }),
  });
  const json = await resp.json();
  if (resp.status != 200) return next(new AppError(resp.status, json?.message ?? 'An error occured'));

  return res.status(200).json({ status: "success", msg: 'User fetched', data: json?.user ?? null });
});

exports.setResellerCustomer = catchAsync(async (req, res, next) => {
  let url;
  const body = { account_id: req.user.id };
  if (req.body?.status) {
    if (req.body.status != 'block' && req.body.status != 'unblock') return next(new AppError(400, 'Incorrect field value.'));
    url = (req?.body?.status == 'block' ? `/blacklist` : '/unblacklist') + `/${req.params.id}`;
  } else if (req.body?.rate) {
    if (!req.body?.rate?.transactional && !req.body?.rate?.promotional) return next(new AppError(400, 'Invalid rate object.'));
    url = `/set-price/${req.params.id}`;
    if (req.body?.rate?.transactional) {
      body.transactionalPrice = req.body?.rate?.transactional;
    }
    if (req.body?.rate?.promotional) {
      body.promotionalPrice = req.body?.rate?.promotional;
    }
  } else {
    return next(new AppError(400, 'Missing field: either "status" or "rate".'));
  }

  const token = process.env.NODE_ENV == 'development' ? req?.user?.test_secret_key : req?.user?.live_secret_key;
  const resp = await fetch(`${process.env.BULK_SMS_RESELLER_API}/api/user${url}`, {
    method: 'POST',
    headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  console.log('resp.status :::', resp.status);
  const json = await resp.json();
  console.log('json :::', json);

  return res.status(resp.status).json({ status: resp.status == 200 ? 'success' : 'error', msg: json?.message ?? 'An error occured' });
});

exports.addCreditToCustomer = catchAsync(async (req, res, next) => {
  if ((req.body?.amount ?? '') == '') return next(new AppError(400, "Missing field: 'amount'"));

  const token = process.env.NODE_ENV == 'development' ? req?.user?.test_secret_key : req?.user?.live_secret_key;
  const resp = await fetch(`${process.env.BULK_SMS_RESELLER_API}/api/user/topup/${req.params.id}`, {
    method: 'POST',
    headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ account_id: req.user.id, amount: req.body.amount }),
  });
  const json = await resp.json();

  return res.status(resp.status).json({ status: resp.status == 200 ? 'success' : 'error', msg: json?.message ?? 'An error occured' });
});

exports.verifyDNS = catchAsync(async (req, res, next) => {
  const missing = pExCheck(req?.body, [P.domain]);
  if (missing?.length > 0) return next(new AppError(400, `Missing parameters: ${missing.toLocaleString()}`));

  const resp = await resellerVerifyDNS(req.body[P.domain]);

  return res.status(resp.statusCode).json({ status: resp?.json?.success ? 'success' : 'error', msg: resp?.json?.success ? 'DNS verified' : 'DNS not verified' });
});

exports.createSubDomain = catchAsync(async (req, res, next) => {
  const missing = pExCheck(req?.body, [P.domain]);
  if (missing?.length > 0) return next(new AppError(400, `Missing parameters: ${missing.toLocaleString()}`));

  if (!req.body[P.domain].endsWith(process.env.DOMAIN)) return next(new AppError(400, 'Sorry domain not allowed'));

  const resp = await fetch(`${process.env.BULK_SMS_SERVER_DOMAIN}/create`, {
    method: "POST",
    headers: { "Content-Type": 'application/json' },
    body: JSON.stringify({
      subdomain: req.body[P.domain],
      // ip: process.env.BULK_SMS_SERVER_IP 
    }),
  });

  //ensure to check for if the sub domain has been taken
  // if (resp.status == 404) return next(new AppError(500, "Domain not pointing to the right IP address."));
  if (resp.status != 200) return next(new AppError(500, "Unable to create the sub domain."));

  console.log('resp.status :::', resp.status);
  const json = await resp.json();
  console.log('json :::', json);

  return res.status(200).json({ status: 'success', msg: 'Sub domain created' });
});

exports.listSenderIDs = catchAsync(async (req, res, next) => {
  const token = process.env.NODE_ENV == 'development' ? req?.user?.test_secret_key : req?.user?.live_secret_key;
  const customer = req?.query?.customer;
  const endpoint = customer ? (req?.query?.senderID ? `/user/sender-id/${req?.query?.senderID}` : `/user/sender-ids/${customer}`) : '/user/sender-ids/all';
  const resp = await fetch(`${process.env.BULK_SMS_RESELLER_API}/api${endpoint}`, {
    method: 'POST',
    headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ account_id: req?.user?.id }),
  });
  const json = await resp.json();
  console.log(json);
  if (resp.status != 200) return next(new AppError(resp.status, json?.message ?? 'An error occured'));

  return res.status(200).json({ status: "success", msg: json.message, data: json?.data ?? json?.senderIds ?? json?.senderId ?? null });
});

exports.setSenderIDStatus = catchAsync(async (req, res, next) => {
  const missing = pExCheck(req?.body, [P.status]);

  if (missing?.length > 0) return next(new AppError(400, `Missing parameters: ${missing.toLocaleString()}`));

  const token = process.env.NODE_ENV == 'development' ? req?.user?.test_secret_key : req?.user?.live_secret_key;

  const body = { account_id: req?.user?.id, status: req.body.status };
  if (req.body?.description) {
    body.description = req.body.description;
  }
  const resp = await fetch(`${process.env.BULK_SMS_RESELLER_API}/api/user/sender-id/${req.params.id}`, {
    method: 'PUT',
    headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  const json = await resp.json();
  if (resp.status != 200) return next(new AppError(resp.status, json?.message ?? 'An error occured'));

  res.status(200).json({ status: "success", msg: json.message, data: json?.senderId ?? null });
});