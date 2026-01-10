const { tok9ja_sequelize } = require("./tok9jaPlusConn");

const { DataTypes } = require("sequelize");
const { getDateTime } = require("../../helpers/utils");
const randtoken = require('rand-token')

const call_agents = tok9ja_sequelize.define(
    "call_agents", {
    id: {
        type: DataTypes.INTEGER,
        autoIncrement: true,
        primaryKey: true
    },
    uid: {
        type: DataTypes.STRING(45),
        defaultValue: randtoken.generator().generate(12, "01234567899876543210973243409877765463456789"),
        unique: true,
        primaryKey: true
    },
    name: {
        type: DataTypes.STRING(255)
    },
    tid: {
        type: DataTypes.STRING(50),
        defaultValue: '',

    },
    email: {
        type: DataTypes.STRING(100),

    },
    phone_no: {
        type: DataTypes.STRING(30)
    },
    daily_duration: {
        type: DataTypes.INTEGER,
        // defaultValue: 270
    },
    bank: {
        type: DataTypes.STRING,
        allowNull: true
    },
    acc_name: {
        type: DataTypes.STRING,
        allowNull: true
    },
    acc_number: {
        type: DataTypes.STRING,
        allowNull: true
    },
    is_active: {
        type: DataTypes.BOOLEAN,
        defaultValue: false
    }
}, {
    timestamps: false,
});

const callAgentsCallHistory = tok9ja_sequelize.define(
    'call_agents_call_history', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
    },
    msisdn: {
        type: DataTypes.STRING(100),
        allowNull: false,
    },
    dest: {
        type: DataTypes.STRING(100),
    },
    duration: {
        type: DataTypes.INTEGER,
        defaultValue: 0,
    },
    start_time: {
        type: DataTypes.STRING(100),
        allowNull: false,
    },
    call_sid: {
        type: DataTypes.STRING(255),
    },
    call_status: {
        type: DataTypes.STRING(15),
        defaultValue: 'ongoing',
    },
}, {
    timestamps: false,
    tableName: 'call_agents_call_history',
});

const call_agents_numbers = tok9ja_sequelize.define(
    'call_agents_numbers',
    {
        agent_id: {
            type: DataTypes.STRING(45)

        },
        msisdn: {
            type: DataTypes.STRING(30)
        },
        is_active: {
            type: DataTypes.INTEGER,
            defaultValue: 1
        },
        excludeKeepAlive: {
            type: DataTypes.BOOLEAN,
            defaultValue: false
        }
    },
    {
        timestamps: false
    }
)

const call_agents_assigned_durations = tok9ja_sequelize.define(
    'call_agents_assigned_durations', {
    id: {
        primaryKey: true,
        type: DataTypes.INTEGER,
        autoIncrement: true
    },
    msisdn: {
        type: DataTypes.STRING(100)
    },
    dest: {
        type: DataTypes.STRING(50)
    },
    duration: {
        type: DataTypes.DOUBLE
    },
    time: {
        type: DataTypes.STRING(100)
    }

},
    {
        timestamps: false
    }
)

const call_agents_assigned_outbounds = tok9ja_sequelize.define(
    'outbound_assigned_durations', {
    msisdn: {
        type: DataTypes.STRING(100)
    },
    dest: {
        type: DataTypes.STRING(50)
    },
    duration: {
        type: DataTypes.DOUBLE
    },
    time: {
        type: DataTypes.STRING(100)
    },
    date: {
        type: DataTypes.STRING(40)
    },
    isRun: {
        type: DataTypes.BOOLEAN,
        defaultValue: false
    },
    retryCount: {
        type: DataTypes.INTEGER,
        defaultValue: 0
    }
},
    {
        timestamps: false
    }
)

const airtimeCredits = tok9ja_sequelize.define("airtimeCredits", {
    // ["Network", "Msisdn", "Duration(seconds)", "Amount(N)"]
    network: DataTypes.STRING(10),
    duration: DataTypes.INTEGER,
    msisdn: DataTypes.STRING(30),
    amount: DataTypes.DOUBLE
})

const outboundCallHistory = tok9ja_sequelize.define("outboundCallHistory", {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
    },
    msisdn: {
        type: DataTypes.STRING(100),
        allowNull: false,
    },
    dest: {
        type: DataTypes.STRING(100),
    },
    duration: {
        type: DataTypes.INTEGER,
        defaultValue: 0,
    },
    start_time: {
        type: DataTypes.STRING(100),
        allowNull: false,
    },
    date: {
        type: DataTypes.STRING(10),
        defaultValue: new Date().toISOString().split('T')[0],
    },
    call_sid: {
        type: DataTypes.STRING(255),
    },
    call_status: {
        type: DataTypes.STRING(15),
        defaultValue: 'ongoing',
    }
    // retryCount: {
    //     type: DataTypes.INTEGER,
    //     defaultValue: 1
    // }
}, {
    timestamps: false,
}
)

call_agents.hasMany(call_agents_numbers, { foreignKey: "agent_id", sourceKey: "uid" });
call_agents_numbers.belongsTo(call_agents, { foreignKey: "agent_id", targetKey: "uid" });

call_agents_assigned_durations.belongsTo(call_agents_numbers, { foreignKey: "msisdn", targetKey: "msisdn" });
call_agents_numbers.hasMany(call_agents_assigned_durations, { foreignKey: "msisdn", sourceKey: "msisdn" });

call_agents_assigned_durations.hasMany(callAgentsCallHistory, { foreignKey: "msisdn", sourceKey: "msisdn" });
callAgentsCallHistory.belongsTo(call_agents_assigned_durations, { foreignKey: "msisdn", targetKey: "msisdn" });


async function sync_models() {
    // await call_agents.sync({ alter: true })
    // await call_agents_assigned_durations.sync({ alter: true })
    // await call_agents_numbers.sync({ alter: true })
    // await callAgentsCallHistory.sync({ alter: true })
    // await weeklyReports.sync({alter:true})
    // await airtimeCredits.sync({ alter: true })
    // await outboundCallHistory.sync({alter:true})
    // await call_agents_assigned_outbounds.sync({ alter: true }) 
}

// sync_models();

if (process.env.NODE_ENV != 'development') {
    sync_models();
}

module.exports = {
    call_agents,
    call_agents_assigned_durations,
    call_agents_numbers,
    callAgentsCallHistory,
    airtimeCredits,
    outboundCallHistory,
    call_agents_assigned_outbounds
}
