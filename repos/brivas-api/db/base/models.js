const { sequelize, numPoolConn, templateConn } = require("../../helpers/conn");
const { DataTypes } = require("sequelize");
const randtoken = require('rand-token');

const accounts = sequelize.define(
    "accounts",
    {
        id: {
            type: DataTypes.STRING(15),
            allowNull: false,
            unique: true,
            primaryKey: true,
            defaultValue: 'BV' + randtoken.generator().generate(9, "01234567899876543210973243409877765463456789")
        },
        is_verified: {
            type: DataTypes.BOOLEAN,
            defaultValue: false
        },
        type: {
            type: DataTypes.STRING(45),
            allowNull: true,
            defaultValue: null

        },
        first_name: {
            type: DataTypes.STRING(30),
            allowNull: true
        },
        last_name: {
            type: DataTypes.STRING(30),
            allowNull: true
        },
        username: {
            type: DataTypes.STRING(45),
            allowNull: true
        },
        business: {
            type: DataTypes.JSON,
            allowNull: true,
            defaultValue: {
                "name": "",
                "email": "",
                "type": "",
                "address": ""
            }
        },
        email: {
            type: DataTypes.STRING(60),
            allowNull: false,
            unique: true
        },
        country_code: {
            type: DataTypes.STRING(5),
            allowNull: true
        },
        phone_number: {
            type: DataTypes.STRING(20),
            allowNull: true
        },
        is_phone_verified: {
            type: DataTypes.BOOLEAN
        },
        test_secret_key: {
            type: DataTypes.STRING(50),
            allowNull: false,
            unique: true,
            defaultValue: 'tk_' + randtoken.uid(31)
        },
        live_secret_key: {
            type: DataTypes.STRING(50),
            allowNull: false,
            unique: true,
            defaultValue: randtoken.uid(31)
        },
        reg_time: {
            type: DataTypes.STRING(30),
            allowNull: false,
            // defaultValue: getDateTime()
        },

        password: {
            type: DataTypes.STRING,
            allowNull: true
        },
        sdp_password: {
            type: DataTypes.STRING(45),
            allowNull: true
        },
        sdp_sid: {
            type: DataTypes.STRING(50),
            allowNull: true
        },
        sdp_token: {
            type: DataTypes.STRING(50),
            allowNull: true
        },
        sid: {
            type: DataTypes.STRING(50),
            allowNull: true,
            defaultValue: ""
        },
        sdpFriendlyName: {
            type: DataTypes.STRING(255),
            allowNull: true,
            defaultValue: ""
        },

        is_blacklist: {
            type: DataTypes.BOOLEAN,
            defaultValue: false
        },
        rates: {
            type: DataTypes.JSON,
            allowNull: false,
            defaultValue: {
                "flashcall": 1,
                "otp": 3,
                "transactional": 3,
                "corporate": 3,
                "promotional": 2.5
            }
        },
        balance: {
            type: DataTypes.DOUBLE,
            defaultValue: 0
        },
        balance_threshold: {
            type: DataTypes.DOUBLE,
            defaultValue: 100
        }
    },
    {
        indexes: [
            {
                name: "idx_reg_time",
                fields: ["reg_time"],
                order: "ASC"
            }
        ],
        timestamps: false,
        // name:"accountsV2",
        // tableName: "accounts"
    }
);

const user_bucket = sequelize.define("user_bucket", {
    id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        autoIncrement: true,
        primaryKey: true
    },
    accountId: {
        type: DataTypes.STRING(15),
        allowNull: false
    },
    transactional_sms_rate: {
        type: DataTypes.JSON,
        // defaultValue:{
        //     unit:{
        //         "MTN":"",
        //         "AIRTEL":"",
        //         "9MOBILE":""
        //     },
        //     wallet:{
        //         "MTN":"",
        //         "AIRTEL":"",
        //         "9MOBILE":""
        //     }
        // }
    },
    promotional_sms_rate: {
        type: DataTypes.JSON,
        // defaultValue:{
        //     unit:{
        //         "MTN":"",
        //         "AIRTEL":"",
        //         "9MOBILE":""
        //     },
        //     wallet:{
        //         "MTN":"",
        //         "AIRTEL":"",
        //         "9MOBILE":""
        //     }
        // }
    },
    call_rates: {
        type: DataTypes.JSON,
        // defaultValue:{
        //     "flash-call":{
        //         "MTN":"",
        //         "AIRTEL":"",
        //         "9MOBILE":""
        //     },
        //     "voice-otp":{
        //         "MTN":"",
        //         "AIRTEL":"",
        //         "9MOBILE":""
        //     }
        // }
    },
    sms_transactional_unit_balance: {
        type: DataTypes.DOUBLE,
        defaultValue: 0.0
    },
    sms_promotional_unit_balance: {
        type: DataTypes.DOUBLE,
        defaultValue: 0.0
    },
    call_unit: {
        type: DataTypes.DOUBLE,
        defaultValue: 0.0
    },
    balance: {
        type: DataTypes.DOUBLE,
        defaultValue: 0.0
    },
    isActive: {
        type: DataTypes.BOOLEAN,
        defaultValue: true
    }
}, {
    indexes: [
        {
            name: "idx_user_bucket_accountId",
            fields: ["accountId"]
        }
    ]
})

const default_sms_rates = sequelize.define("default_sms_rates", {
    id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        autoIncrement: true,
        primaryKey: true
    },
    lower_bound: {
        type: DataTypes.DOUBLE,
        defaultValue: 0.0
    },
    upper_bound: {
        type: DataTypes.DOUBLE,
        defaultValue: 0.0
    },
    type: {
        type: DataTypes.STRING(15), //promotional or transactional

    },
    mno: {
        type: DataTypes.STRING(10) //
    },
    unit_rate: {
        type: DataTypes.DOUBLE,
    },
    wallet_rate: {
        type: DataTypes.DOUBLE
    }

})

const apps = sequelize.define("apps", {
    id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        autoIncrement: true,
        primaryKey: true
    },
    uid: {
        type: DataTypes.STRING(8),
        allowNull: false,
        unique: true
    },
    type: {
        type: DataTypes.STRING(10),
        allowNull: false
    },
    name: {
        type: DataTypes.STRING(45),
        allowNull: false,
        unique: false
    },
    slug: {
        type: DataTypes.STRING(45),
        allowNull: true
    },
    create_mode: {
        type: DataTypes.STRING(5),
        allowNull: false
    },
    description: {
        type: DataTypes.TEXT,
        allowNull: false
    },
    icon: {
        type: DataTypes.TEXT,
        allowNull: false
    },
    features: {
        type: DataTypes.TEXT,
        allowNull: true
    },
    required_docs: {
        type: DataTypes.STRING(255),
        allowNull: false
    },
}, { timestamps: false }
);

// add an indesx to  history for faster updates.
const sms_history = sequelize.define("sms_history",
    {
        id: {
            type: DataTypes.INTEGER,
            allowNull: true,
            autoIncrement: true,
            primaryKey: true
        },

        accountId: {
            type: DataTypes.STRING(100)
        },
        "sid": {
            type: DataTypes.STRING(100),
            allowNull: true
        },
        "rid": {
            type: DataTypes.STRING(100),
            allowNull: true
        },
        uAID: {
            type: DataTypes.INTEGER,
            allowNull: true
        },
        serviceId: {
            type: DataTypes.STRING(100),
            allowNull: true
        },
        from: {
            type: DataTypes.STRING(100),
            allowNull: true
        },
        "to": {
            type: DataTypes.STRING(45),
            allowNull: false
        },
        "status": {
            type: DataTypes.STRING(20),
            default: "pending"
        },
        "type": {
            type: DataTypes.STRING(20)
        },
        "msg": {
            type: DataTypes.STRING(255),
            allowNull: true
        },
        islive: {
            type: DataTypes.BOOLEAN,
            defaultValue: true
        },
        ratePerSMS: { // this is always going to be in unit.
            type: DataTypes.DOUBLE
        },
        date: {
            type: DataTypes.STRING(10),
            defaultValue: new Date().toISOString().split('T')[0],
        },
        time: {
            type: DataTypes.STRING(15),
            defaultValue: new Date().toISOString().split('T')[1],
        },
        originBucketId: { //do this accros board for refund of balances.
            type: DataTypes.DOUBLE,
            // allowNull:false
        },
        sms_type: {
            type: DataTypes.STRING(30),
            allowNull: true,
            // defaultValue:"transactional"
        }
        // is_verified:{
        //     type:DataTypes.BOOLEAN
        // }

    }, {
    timestamps: false,
    indexes: [
        {
            name: "idx_sms_history_accountId",
            fields: ["accountId"]
        },
        {
            name: "idx_sms_history_uAID",
            fields: ["uAID"]
        },
        {
            name:"idx_sms_rid",
            fields:["rid"]
        },
        {
            name:"idx_sms_sid",
            fields:["sid"]
        }
    ]
}
)

const flash_call_history = sequelize.define("flash_call_history", {
    id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        autoIncrement: true,
        primaryKey: true
    },
    accountId: {
        type: DataTypes.STRING(45),
        allowNull: false
    },
    uAID: {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 1,
        autoIncrement: false
    },
    from_number: {
        type: DataTypes.STRING(45),
        allowNull: false
    },
    to_number: {
        type: DataTypes.STRING(45),
        allowNull: false
    },
    retry_count: {
        type: DataTypes.INTEGER,
        defaultValue: 0
    },
    is_verified: {
        type: DataTypes.BOOLEAN,
        defaultValue: false
    },
    sid: {
        type: DataTypes.STRING(100),
        allowNull: true
    },
    date: {
        type: DataTypes.STRING(10),
        defaultValue: new Date().toISOString().split('T')[0],
    },
    time: {
        type: DataTypes.STRING(15),
        defaultValue: new Date().toISOString().split('T')[1],
    },
    status: {
        type: DataTypes.STRING(50),
        defaultValue: "pending"
    },
    date: {
        type: DataTypes.STRING(10),
        defaultValue: new Date().toISOString().split('T')[0],
    },
    islive: {
        type: DataTypes.BOOLEAN,
        defaultValue: true
    },
    ratePerCall: {
        type: DataTypes.INTEGER

    }
}, {
    timestamps: false,
    // tableName: 'flash_call_histories',
    indexes: [
        {
            name: "idx_flash_call_history_accountId",
            fields: ["accountId"]
        },
        {
            name: "idx_flash_call_history_uAID",
            fields: ["uAID"]
        }
    ]
}
);

const registered_msisdns = sequelize.define("registered_msisdns", {
    id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        autoIncrement: true,
        primaryKey: true
    },
    accountId: {
        type: DataTypes.STRING(45),
        allowNull: false
    },
    country_code: {
        type: DataTypes.STRING(5),
        allowNull: false
    },
    "phone": {
        type: DataTypes.STRING(15),
        allowNull: false
    },
}, { timestamps: false });

const user_apps = sequelize.define("user_apps", {
    id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        autoIncrement: true,
        primaryKey: true
    },
    accountId: {
        type: DataTypes.STRING(45),
        allowNull: false
    },
    // ref_app: { // not needed for now, but left incase
    //     type: DataTypes.STRING(50),
    //     allowNull: true
    // },
    meta: {
        type: DataTypes.JSON,
        allowNull: true
    },
    slug: {
        type: DataTypes.STRING(45),
        allowNull: false
    },
    webhook: {
        type: DataTypes.STRING(255),
        allowNull: true
    },
    limit: {
        type: DataTypes.INTEGER,
        defaultValue: 4
    },
    isEnabled: {
        type: DataTypes.BOOLEAN,
        defaultValue: true
    }

}, {
    timestamps: false,
    indexes: [
        {
            name: "idx_user_apps_accountId",
            fields: ["accountId"]
        },
        {
            name: "idx_user_apps_slug",
            fields: ["slug"]
        }
    ]
});

const ussd_menus = sequelize.define("ussd_menus", {
    id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        autoIncrement: true,
        primaryKey: true
    },
    code: {
        type: DataTypes.STRING(10),
        unique: true,
        allowNull: false
    },
    str_menu: {
        type: DataTypes.JSON,
        allowNull: false
    }
}, { timestamps: false });

const ussd_sessions = sequelize.define("ussd_sessions", {
    id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        autoIncrement: true,
        primaryKey: true
    },
    code: {
        type: DataTypes.STRING(10),
        allowNull: false
    },
    sessionId: {
        type: DataTypes.STRING(255),
        allowNull: false
    },
    subscriber: {
        type: DataTypes.STRING(20),
        allowNull: false
    },
    isActive: {
        type: DataTypes.BOOLEAN,
        defaultValue: true
    }
}, {
    // timestamps: false,
    indexes: [
        {
            unique: true,
            fields: ["subscriber", "sessionId", "code"]
        }
    ]

});

const serviceErrors = sequelize.define("service_errors", {
    id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        autoIncrement: true,
        primaryKey: true
    },
    errorMessage: {
        type: DataTypes.STRING(255)
    },
    msisdn: {
        type: DataTypes.STRING(20)
    },
    serviceId: {
        type: DataTypes.STRING(100)
    },
    productId: {
        type: DataTypes.STRING(100)
    },
    network: {
        type: DataTypes.STRING(10)
    },
    accountId: {
        type: DataTypes.STRING(25)
    }

})

const contacts = sequelize.define("contacts", {
    id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        autoIncrement: true,
        primaryKey: true
    },
    accountId: {
        type: DataTypes.STRING(45),
        allowNull: false,
        defaultValue: ""
    },

    numbers: {
        type: DataTypes.JSON
    },
    uid: {
        type: DataTypes.STRING(100),
        allowNull: false,
        defaultValue: 'CL' + randtoken.uid(12),
        // primaryKey:true
    },
    name: {
        type: DataTypes.STRING(100),
        allowNull: true
    }
}, { timestamps: false });

const senderIds = sequelize.define("senderIds",
    {
        id: {
            type: DataTypes.INTEGER,
            allowNull: false,
            autoIncrement: true,
            primaryKey: true
        },
        accountId: {
            type: DataTypes.STRING(45),
            allowNull: false,
        },
        sender: {
            type: DataTypes.STRING(255),
        },
        status: {
            type: DataTypes.STRING(100),
            defaultValue: "pending"
        },
        slug: {
            type: DataTypes.STRING(45)
        },
        docs: {
            type: DataTypes.JSON
        },
        approved: {
            type: DataTypes.BOOLEAN,
            defaultValue: false
        },
        mno_approved: {
            type: DataTypes.BOOLEAN,
            defaultValue: false
        },
        type: {
            type: DataTypes.STRING(100),
            defaultValue: "promotional"
        },
        isPublic: { //should be available to account customers
            type: DataTypes.BOOLEAN,
            defaultValue: false
        },
        isGeneral: { //for BR sender IDs that should be available to users
            type: DataTypes.BOOLEAN,
            defaultValue: false
        },
    },
    {
        timestamps: false,
        indexes: [
            {
                unique: true,
                fields: ["sender", "type"]
            }
        ]
    }
);

// for any sync performed in this model, update other backend repos  with the columns in the schema fro the numberpool
// syncs made for number pool should only be done here and once done, update every other repo using this table.
const NumberPool = numPoolConn.define("number_pool", {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
    },
    number: {
        type: DataTypes.STRING(15),
        allowNull: false,
        unique: true
    },
    is_reserved: {
        type: DataTypes.INTEGER,
        defaultValue: 0,
    },
    is_assigned: {
        type: DataTypes.INTEGER,
        defaultValue: 0,
    },
    is_manual: {
        type: DataTypes.INTEGER,
        defaultValue: 0,
    },
    is_tok9ja: {
        type: DataTypes.INTEGER,
        defaultValue: 0,
    },
    is_tok9ja_plus: {
        type: DataTypes.INTEGER,
        defaultValue: 0,
    },
    is_agent: {
        type: DataTypes.INTEGER,
        defaultValue: 0,
    },
    keep_alive_retrial_count: {
        type: DataTypes.INTEGER,
        defaultValue: 0,
    },
    did_ring_today: {
        type: DataTypes.INTEGER,
        defaultValue: 0,
    },
    last_time_used: {
        type: DataTypes.STRING(45),
    },
    isMTNRingToday: {
        type: DataTypes.BOOLEAN,
        defaultValue: false
    },
    isAIRTELRingToday: {
        type: DataTypes.BOOLEAN,
        defaultValue: false
    },
    isAIRTEL: {
        type: DataTypes.BOOLEAN,
        defaultValue: false
    },
    isMTN: {
        type: DataTypes.BOOLEAN,
        defaultValue: false
    }

}, {
    tableName: 'number_pool',
    timestamps: false,
});

// change from serviceTest to services
const services = sequelize.define('services', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
    },
    serviceName: {
        type: DataTypes.STRING(45),
        allowNull: false,
    },
    accountId: {
        type: DataTypes.STRING(45),
        allowNull: false,
    },
    serviceId: {
        type: DataTypes.STRING(100),
        allowNull: true,
        unique: false,
    },
    productId: {
        type: DataTypes.STRING(100),
        unique: true
    },
    serviceCode: {
        type: DataTypes.STRING,
        allowNull: false,
        unique: false,
    },
    operator: {
        type: DataTypes.STRING(20),
        allowNull: false,
    },
    smsCallbackUrl: DataTypes.STRING,
    ussdCallbackUrl: DataTypes.STRING,
    subscriptionCallbackUrl: DataTypes.STRING,
    unsubscriptionCallbackUrl: DataTypes.STRING,
    contentDeliveryCallbackUrl: DataTypes.STRING,
    pricePoint: {
        type: DataTypes.DOUBLE,
        defaultValue: 0.0
    },
    hostingType: DataTypes.STRING,
    serviceType: {
        type: DataTypes.STRING,
        defaultValue: "sms"
    },
    isOnDemand: {
        type: DataTypes.BOOLEAN,
        defaultValue: false
    }
}, {
    timestamps: false,
    indexes: [
        {
            name: "idx_services_serviceId",
            fields: ["serviceId"]
        },
        {
            name: "idx_services_productId",
            fields: ["productId"]
        },
        {
            name: "idx_services_accountId",
            fields: ["accountId"]
        },
    ]
});

const voice_otp = sequelize.define("voice_otp", {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
    },
    accountId: {
        type: DataTypes.STRING(45),
        allowNull: false
    },
    otp: {
        type: DataTypes.STRING(6),
        allowNull: false
    },
    phoneNumber: {
        type: DataTypes.STRING(15),
        allowNull: false
    },
    source: {
        type: DataTypes.STRING(15),
        allowNull: false
    },
    callSid: {
        type: DataTypes.STRING(100)
    },
    status: {
        type: DataTypes.STRING(20),
        defaultValue: "pending"
    },
    date: {
        type: DataTypes.STRING(10),
        defaultValue: new Date().toISOString().split('T')[0],
    },
    deliveryTime: {
        type: DataTypes.DATE,
        defaultValue: DataTypes.NOW
    }
}, {
    timestamps: false
});

const subscriptions = sequelize.define("service_subscriptions", {
    network: {
        type: DataTypes.STRING(10)
    },
    payload: {
        type: DataTypes.JSON
    },
    productId: {
        type: DataTypes.STRING(100)
    },
    processed: {
        type: DataTypes.BOOLEAN,
        defaultValue: false
    },
    createdAt: {
        type: DataTypes.STRING(10),
        defaultValue: new Date().toISOString().split('T')[0],
    }
})

const templates = templateConn.define("templates", {
    id: {
        type: DataTypes.INTEGER,
        unique: true,
        autoIncrement: true,
        primaryKey: true
    },
    templateId: {
        type: DataTypes.INTEGER,
        unique: true,
    },
    template_url: {
        type: DataTypes.STRING(255)
    },
    hosted_ip: {
        type: DataTypes.STRING(20)
    }
}, {
    timestamps: false,
});

const template_users = templateConn.define("template_users", {
    id: {
        type: DataTypes.INTEGER,
        unique: true,
        autoIncrement: true,
        primaryKey: true
    },
    accountId: {
        type: DataTypes.STRING(45),
        allowNull: false
    },
    // accountId: {
    //     type: DataTypes.STRING(15)
    // },
    templateId: {
        type: DataTypes.INTEGER
    },
    domain: {
        type: DataTypes.STRING(255)
    },
    resellerName: {
        type: DataTypes.STRING(255)
    },
    title: {
        type: DataTypes.STRING(255)
    },
    supportMail: {
        type: DataTypes.STRING(255)
    },
    physicalAddress: {
        type: DataTypes.STRING(255)
    },
    supportPhoneNumber: {
        type: DataTypes.STRING(255)
    },
    primaryColor: {
        type: DataTypes.STRING(255)
    },
    secondaryColor: {
        type: DataTypes.STRING(255)
    },
    introText: {
        type: DataTypes.STRING(255)
    },
    aboutUs: {
        type: DataTypes.STRING(255)
    },
    copy: {
        type: DataTypes.STRING(255)
    },
    instagramLink: {
        type: DataTypes.STRING(255)
    },
    facebookLink: {
        type: DataTypes.STRING(255)
    },
    twitterLink: {
        type: DataTypes.STRING(255)
    },
    newletterSignup: {
        type: DataTypes.BOOLEAN
    },
    status: {
        type: DataTypes.STRING(20),
        defaultValue: "deploying"
    },
    transactionalSmsRate: {
        type: DataTypes.STRING(10),
    },
    promotionalSmsRate: {
        type: DataTypes.STRING(10),
    },
});

const transactions = sequelize.define("transactions", {
    id: {
        type: DataTypes.INTEGER,
        unique: true,
        autoIncrement: true,
        primaryKey: true
    },
    trxId: {
        type: DataTypes.STRING(20),
        unique: true,

    },
    accountId: {
        type: DataTypes.STRING(45),
        allowNull: false
    },
    amount: {
        type: DataTypes.DOUBLE,
        allowNull: false
    },
    status: {
        type: DataTypes.STRING(10),
        defaultValue: "Pending"
    }
})

accounts.hasMany(registered_msisdns);
accounts.hasMany(contacts);
// accounts.hasMany(bulk_sms_history);
accounts.hasMany(senderIds, { foreignKey: "accountId", sourceKey: "id" });
accounts.hasMany(sms_history, { foreignKey: "accountId", "sourceKey": "id" });
accounts.hasMany(voice_otp, { foreignKey: "accountId", sourceKey: "id" });
accounts.hasMany(user_apps, { foreignKey: "accountId", sourceKey: "id" });
accounts.hasMany(services, { foreignKey: "accountId", sourceKey: "id" });
accounts.hasMany(flash_call_history, { "foreignKey": "accountId", sourceKey: "id" });

voice_otp.belongsTo(accounts, { foreignKey: "accountId", targetKey: "id" });
user_apps.belongsTo(accounts, { foreignKey: "accountId", targetKey: "id" });
senderIds.belongsTo(accounts, { foreignKey: "accountId", targetKey: "id" });
user_apps.hasMany(sms_history, { foreignKey: "uAID", sourceKey: "id" });
flash_call_history.belongsTo(user_apps, { foreignKey: "uAID", targetKey: "id" });
user_apps.hasMany(flash_call_history, { foreignKey: "uAID", sourceKey: "id" });
flash_call_history.belongsTo(accounts, { foreignKey: "accountId", targetKey: "id" });

services.belongsTo(accounts, { foreignKey: "accountId", targetKey: "id" });
sms_history.belongsTo(accounts, { foreignKey: "accountId", targetKey: "id" });
sms_history.belongsTo(user_apps, { foreignKey: "uAID", targetKey: "id" });
// accounts.hasMany(template_users, { "foreignKey": "accountId", sourceKey: "id" });
// template_users.belongsTo(accounts, { foreignKey: "accountId", targetKey: "id" });



// accounts.hasMany(voice_otp, { foreignKey: "accountId", sourceKey: "id" });
// voice_otp.belongsTo(accounts, { foreignKey: "accountId", targetKey: "id" });

async function sync_models() {
    // await accounts.sync({ alter: true });
    // await apps.sync({ alter: true });
    // await user_apps.sync({ alter: true }); //to sync with main
    // await services.sync({ alter: true });
    await sms_history.sync({ alter: true });
    // await flash_call_history.sync({ alter: true }); //sync with main
    // await registered_msisdns.sync({ alter: true });
    // await ussd_menus.sync({ alter: true });
    // await ussd_sessions.sync({ alter: true });
    // await contacts.sync({ alter: true });
    // await senderIds.sync({ alter: true });
    // await NumberPool.sync({ alter: true });
    // await voice_otp.sync({ alter: true }); //to sync with main //new
    // await services.sync({ alter: true }); // sync on next push
    // await templates.sync({alter:true}) // new
    // await template_users.sync({ alter: true }) //new
    // await transactions.sync({ alter: true }) // new
    // await serviceErrors.sync({"alter":true})
    // await subscriptions.sync({alter:true})
    // await user_bucket.sync({alter:true}) //sync with main
    // await default_sms_rates.sync({alter:true}) //sync with main
}

// try{
// sync_models();
// }catch(error){
//     console.log("error::::", error)
// }

if (process.env.NODE_ENV != 'development') {
    sync_models();
}

module.exports = {
    accounts, apps, sms_history,
    flash_call_history, voice_otp,
    registered_msisdns, user_apps,
    ussd_menus, ussd_sessions, contacts,
    // bulk_sms_history,
    smsSenderIds: senderIds,
    
    NumberPool,
    smsUssdService: services,
    serviceErrors,
    subscriptions,
    templates,
    template_users,
    transactions,
    user_bucket,
    default_sms_rates
}