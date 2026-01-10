exports.ACCOUNT_TYPES = {
    PERSONAL: 'Personal',
    SERVICE_PROVIDER: 'Service Provider',
    CONTENT_OWNER: 'Content Owner',
};
exports.MNO_MAILS = ["", "", ""]

exports.APP_TYPES = {
    SMS: "sms",
    SMS_OTP: "sms-otp",
    BULK_SMS: "bulk-sms",
    VOICE: "voice",
    FLASH_CALL: "flash-call",
    INBOUND_CALL: "inbound-call",
    SMS_CONTENT: "sms-content",
    USSD_PULL: "ussd",
    SMS_MT:"SMS-MT",
    VOICE_OTP: "voice-otp"
};

exports.BALANCE_RESPONSES = {
    live: 'Insufficient unit. Kindly topup or use test key for testing.',
    test: 'Trial limit reached. Kindly switch to live mode or request for more test units.'
}

exports.APP_TYPES_LIST = [this.APP_TYPES.BULK_SMS, this.APP_TYPES.SMS, this.APP_TYPES.SMS_OTP, this.APP_TYPES.VOICE, this.APP_TYPES.FLASH_CALL, this.APP_TYPES.INBOUND_CALL, this.APP_TYPES.SMS_CONTENT, this.APP_TYPES.USSD_PULL]

exports.CALL_STATUS = {
    BUSY: "busy",
    ANSWERED: "answered",
    RINGING: "ringing",
    INITIATED: "initiated",
    CANCELED: "canceled",
    NOANSWER: "no-answer",
    COMPLETED: "completed",
    FAILED: "failed"
};

exports.APPS_SLUG = {
    FLASH_CALL: "flash-call-verification",
    USSD: "ussd",
};

exports.SERVICE_MODE = {
    TEST: 'test',
    LIVE: 'live',
};

exports.SERVICE_SUBSCRIPTION_TYPE = {
    INITIAL: 'initial',
    RENEWAL: 'renewal',
    FAILED: "failed",
    SUCCESS: "success",
    INVALID: "invalid",
    UNSUB: "unsub"
}

// this is original
exports.FLASH_CALL_ACCT_SID = process.env.FLASH_CALL_ACCT_SID //'ACae6e420f425248d6a26948c17a9e2acf';
exports.FLASH_CALL_ACCT_TOKEN = process.env.FLASH_CALL_ACCT_TOKEN //'56d6fe4928734b00801ba7f456598e06';
exports.FLASH_CALL_APP_ID = process.env.FLASH_CALL_APP_ID //'APa41bb66960044df88d481f7c70da0df6';


// this is test for the keepalive, credentials here are for the subaccount of chigozieok@billyronks.net
// exports.FLASH_CALL_ACCT_SID = 'ACc12a479f03ac0df2314bddcf04d148b3';
// exports.FLASH_CALL_ACCT_TOKEN = '56d6fe4928734b00801ba7f456598e06';
// exports.FLASH_CALL_APP_ID = 'APa41bb66960044df88d481f7c70da0df6';

// exports.FLASH_CALL_ACCT_SID = 'ACdeb185650c516d0c0955db459ca65e10';
// exports.FLASH_CALL_ACCT_TOKEN = '0ca839fc2781ac6e8c91131260c4a57e';
// exports.FLASH_CALL_APP_ID = 'AP5d1ff59d88f345498463e6bc2ad4dd80';

exports.CLIENT_KEEP_ALIVE_RETRIAL_COUNT = 4;// 12;
exports.SMS_PRICING = {
    UNIT_PRICE: 4,
    TRX_FEE: 20,
    BASE_UNIT: 1000
}

exports.CALL_PRICING = {
    UNIT_PRICE: 1,
    TRX_FEE: 20,
    BASE_UNIT: 500
}

exports.SMS_MT_USE_CASES_UID = {
    P2P: 'jgkd8t',
    SERVICE_CONTENT: '7dht35',
    BULK_SMS: "mnt5bsylak",
    OTP: "axscdvf3"
}

exports.DEFAULT_OTP_LENGTH = 6;
exports.TRIAL_LIMIT = 4;
exports.FLASH_CALL_MIN_BALANCE = 2;
exports.KEEP_ALIVE_CALL_CHARGE_PER_MINUTE = 15;
exports.DEFAULT_SMS_MT_SENDER = "BILRONKP";
exports.DEFAULT_SMS_OTP_SENDER = "BRToken";
exports.DEFAULT_SMS_BULK_SENDER = "BILRONKP"
exports.SMS_MT_SENDERS = {
    "MTN": "44004",
    "GLO": "4904",
    "AIRTEL": "44004",
    "9MOBILE": "66940",
    "TOK9JA": "44004"
};
exports.PAGE_FETCH_LIMIT = 20;
exports.CALL_AGENT_NETWORK_CHARGE_PER_MINUTE = {
    "MTN": 15,
    "AIRTEL": 15,
    "9MOBILE": 15,
    "GLO": 15
};

exports.CALLBACKS = {
    FLASH_: {
        url: "https://api.brivas.io/flash-call/callback",
        app_id: "APa41bb66960044df88d481f7c70da0df6"
    },
    OUTBOUND_: {
        url: "https://api.brivas.io/outbound/callback",
        app_id: "APc1f690f37a334b299de649ce36d22240"
    },
    KEEPALIVE_: {
        url: "https://api.brivas.io/keep-alive/callback"
    },
    VOICE_OTP: {
        url: " http://stage.brivas.io:3000/voice-otp/callback ",
        app_id: "APfed0837517df4ca5ae224ba4eab14810"
        // app_id: "AP21ba07a0ed584a4c8dfd5bc4cf2bb3ce"
    }
}

exports.NUMPOOL_RING_UPDATES = {
    "mtn": { "isMTNRingToday": true },
    "airtel": { "isAIRTELRingToday": true }
}

exports.DEFAULT_SERVICE_CALLBACKS = {
    "ussd": "https://api.brivas.io/brhosted/services/ussd",
    "sms": "https://api.brivas.io/brhosted/services/sms-mo"
}

exports.ZOHO_LAYOUT_MODULES = {
    BRIVAS: "BRIVAS",
}

exports.ZOHO_LAYOUT_IDS = {
    VAS_SERVICE: "5297812000006783714",
}

exports.ZOHO_SCHEMA_NAMES = {
    VAS_SERVICE: "VAS Service",
}

exports.DEFAULT_senderIds = [{ sender: 'BRTrans', type: 'transactional' }, { sender: 'BILRONKP', type: 'promotional' }, { sender: 'BRToken', type: 'corporate' }];

exports.SMSC_V2_SYSTEM_ID = {
    transactional: { sys_id: "bulk_trans", sender: "BRTrans" },
    promotional: { sys_id: "bulk_promo", sender: "BILTONKP" },
    corporate: { sys_id: "bulk_corp", sender: "BRToken" },
    mt: {
        sys_id: "mt",
        sender: {
            "MTN": "44004",
            "GLO": "4904",
            "AIRTEL": "44004" //this maybe incorrect
        }
    }
}

exports.SUPPORT_MAIL = ""

exports.RATE_TYPES = ["unit","wallet"]

exports.SMS_ERRORS = {
    "69":"Units Expired",
    "5555":"Bind disconnect",
    "20":"Network Error",
    "40":"Invalid Source",
    "50":"Invalid reciepient",
    "60":"Message too long",
    "61":"Message expired"
}

exports.BIND_TYPE = {
    "transactional":"trans",
    "corporate":"corp",
    "promotional":"promo"
}