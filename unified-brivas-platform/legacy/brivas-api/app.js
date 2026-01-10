require("dotenv").config();
require("./helpers/cronJobs");
// require("./helpers/telegrambot");
const express = require("express");
const cors = require('cors');
const session = require('express-session');
const MongoStore = require('connect-mongo');
const path = require('path');
const xmlparser = require('express-xml-bodyparser');
const MySqlSession = require("express-mysql-session")(session);
const {updateJob, scheduledJob} = require("./helpers/vasSubscriptionCron");
const baseRouter = require("./routes/baseRouter");
const globalErrorHandler = require("./helpers/errorhandler");
// const express_handlebars = require("express-handlebars");

// lsof -i :3000
// kill -9 PROCESS-ID

const app = express();
// const port = process.env.NODE_ENV == 'development' ? 3000 : 3001;
const port = process.env.PORT;
// console.log(port)

const sessOption = {
    secret: process.env.SESSION_SECRET,
    proxy: process.env.NODE_ENV != 'development',
    cookie: { httpOnly: true, secure: process.env.NODE_ENV != 'development', },
    resave: false,
    saveUninitialized: false,
    store: MongoStore.create({
        mongoUrl: process.env.MONGO_STORE,
        ttl: 14 * 24 * 60 * 60,
        autoRemove: 'native',
        touchAfter: 24 * 3600,
    }),
};
if (process.env.NODE_ENV != "development") {
    //   app.set('trust proxy', 1) // trust first proxy
    //   sessOption.cookie.secure = true // serve secure cookies
    sessOption.cookie.sameSite = "none";
}

// for sqlSessionStore
// const dbConfig = {
//     host: process.env.DB_HOST,
//     port: parseInt(process.env.DB_PORT, 10),
//     user: process.env.DB_USER,
//     password: process.env.DB_PWD,
//     database: process.env.DB_NAME,
// }

// // console.log(dbConfig)

// const sessionStore = new MySqlSession(dbConfig)

// const sessOption = {
//     store: sessionStore,
//     secret: process.env.SESSION_SECRET,
//     resave: false,
//     saveUninitialized: false,
//     cookie: {
//         maxAge: 14 * 24 * 60 * 60, // 14 days
//         httpOnly: true,
//         // secure: process.env.NODE_ENV != 'development',
//         signed: false
//     }
// }

// if (process.env.NODE_ENV != "development") {
//     app.set('trust proxy', 1) // trust first proxy
//     // sessOption.cookie.secure = true // serve secure cookies  // removed this last and also the secure option
//     sessOption.cookie.sameSite = "none";
// }
// console.log("sessionOption:::", sessOption)
app.use(session(sessOption));

const corsOptions = {
    origin: process.env.NODE_ENV != 'development' ? ['https://brivas.io', 'https://dashboard.brivas.io', 'https://tempurl.debtrecuva.ng'] : ['http://localhost:3002', 'https://dev.brivas.io'],
    credentials: true,
    optionsSuccessStatus: 200 // some legacy browsers (IE11, various SmartTVs) choke on 204
};

const prefix = process.env.ROUTE_PREFIX;

app.use(cors(corsOptions));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(xmlparser());
app.use(prefix, express.static('public'));
// app.use(express.static(__dirname + '/public'));
// app.use('*/images',express.static('public/images'));
// app.use('/sola', express.static(path.join(__dirname, 'public')));

app.use(prefix, baseRouter);

app.use(globalErrorHandler);


// app.get("*", function (req, res) {
//     // res.render("404");
//     console.log(req.originalUrl);
//     res.send(req.originalUrl);
// });

updateJob.start();

app.listen(port, () => {
    console.log("Running on port " + port);
});