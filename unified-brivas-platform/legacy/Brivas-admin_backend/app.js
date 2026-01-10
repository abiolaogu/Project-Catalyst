require("dotenv").config();
const express = require("express");
const cors = require('cors');
const session = require('express-session');
const MongoStore = require('connect-mongo');
const path = require('path');
const xmlparser = require('express-xml-bodyparser');
// const MySqlSession = require("express-mysql-session")(session);
const baseRouter = require("./routes/baseRouter");
const globalErrorHandler = require("./helpers/errorhandler");
const AppError = require("./helpers/appError");
// const express_handlebars = require("express-handlebars");


const app = express();
// const port = process.env.NODE_ENV == 'development' ? 3000 : 3001;
const port = process.env.PORT;
// console.log(port)

// const sessOption = {
//     secret: process.env.SESSION_SECRET,
//     proxy: process.env.NODE_ENV != 'development',
//     cookie: { httpOnly: true, secure: process.env.NODE_ENV != 'development', },
//     resave: false,
//     saveUninitialized: false,
//     store: MongoStore.create({
//         mongoUrl: process.env.MONGO_STORE,
//         ttl: 14 * 24 * 60 * 60,
//         autoRemove: 'native',
//         touchAfter: 24 * 3600,
//     }),
// };
// if (process.env.NODE_ENV != "development") {
//       app.set('trust proxy', 1) // trust first proxy
//     sessOption.cookie.secure = true // serve secure cookies
//     sessOption.cookie.sameSite = "none";
// }
// // else{
// //     sessOption.cookie.secure = false // serve secure cookies
// // }

// app.use(session(sessOption));

const corsOptions = {
    origin: ['http://localhost:3000', 'https://admin.brivas.io', 'https://musical-broccoli-67r46jq9ggrfrgvx-3000.app.github.dev/'], //process.env.NODE_ENV != 'development' ? ['https://brivas.io', 'https://dashboard.brivas.io'] : ['http://localhost:3002', 'https://dev.brivas.io'],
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

app.use(baseRouter);



app.use("/", (req, res, next) => {
    console.log(req.url)
    return next(new AppError(404, ` Path Not found: ${req.url}.  method:${req.method}`))

    
    
})

app.use(globalErrorHandler);

app.listen(port, () => {
    console.log("Running on port " + port);
});