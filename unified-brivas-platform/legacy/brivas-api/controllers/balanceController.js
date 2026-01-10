// to handle  balance management of users for different services 
const crypto = require("crypto");
const fs = require('fs');
const PDFDocument = require("pdfkit-table");
const { topUpUserBalanceLive, setBalanceThreshold, get_users, updateTransaction, fetchTransactions, countTransactionsForPages, transactionsByDateRange, fetch_sms_rates, add_user_bucket, getUserSmsRates } = require("../db/base/query")
const { initiatePayment, pInCheck, pExCheck, sendEmail } = require("../helpers/utils")
const { topupValidator } = require("../helpers/validator")
const P = require("../helpers/params")
const fetch = require("node-fetch")
const AppError = require("../helpers/appError")
const { SUPPORT_MAIL, RATE_TYPES } = require("../helpers/consts")
const catchAsync = require("../helpers/catchAsync");



// create route to get balance
// create a middleware specifically for balances
exports.getBalance = catchAsync(async (req, res, next) => {
    const uid = req?.user?.id
    const user_bucket = await getUserSmsRates(uid)

    console.log(user_bucket)

    let wallet_balance = 0, transactional_balance=0,promotional_balance =0,call_balance=0

    if (user_bucket.length >0){
        wallet_balance = Number((user_bucket.reduce((total, item) => total + item[P.balance], 0.0)).toFixed(2));
        transactional_balance = Number((user_bucket.reduce((total, item) => total + item[P.sms_transactional_unit_balance], 0.0)).toFixed(2))
        promotional_balance = Number((user_bucket.reduce((total, item) => total + item[P.sms_promotional_unit_balance], 0.0)).toFixed(2))
        call_balance = Number((user_bucket.reduce((total, item) => total + item[P.call_unit], 0.0)).toFixed(2))
    }

    // return res.status(200).json({ data: { balance: req?.user?.balance ? req?.user?.balance : 0.0 }, status: "success", msg: "Balance fetched" })

    return res.status(200).json({ data: { balance: wallet_balance, transactional_sms_balance:transactional_balance, promotional_sms_balance:promotional_balance, call_service_balance: call_balance}, status: "success", msg: "Balance fetched" })
})

// route to make payments

exports.topup = catchAsync(async (req, res, next) => {
    // console.log(req?.user)
    const uid = req?.user?.id
    const valid_ = topupValidator.validate(req?.body);
    if (valid_?.error) return next(new AppError(400, valid_?.error?.message?.replace(/['"]/g, "")));

    const email = req?.body?.email ? req?.body?.email : req?.user?.email;
    const option = {};
    if (req.body?.callbackUrl) {
        option.callbackUrl = req.body?.callbackUrl;
    }
    // this works... remains passing it to the paystack webhook.
    const sms_rates_resp = await fetch_sms_rates(Number(req.body?.unit))
    // console.log("rates::::", sms_rates_resp)
    let user_new_rates = {
        "promotional": {
            "unit": {},
            "wallet": {}
        },
        "transactional": {
            "unit": {},
            "wallet": {}
        }
    }
    sms_rates_resp.forEach(item => {
        RATE_TYPES.forEach(rate_type => {
            user_new_rates[item.type][rate_type][item.mno] = item[`${rate_type}_rate`]
        }
        )

    })

    user_new_rates.call = {
        "wallet":{
            "flash":3,
            "voice":4
        },
        "unit":{
            "flash":1,
            "voice":2
        }
    }

    // console.log("sms_rates::::", user_new_rates)

    // const response = await initiatePayment(req?.body?.amount, req.body?.unit, uid, email, option, user_new_rates);
    const response = await initiatePayment(req?.body?.amount, uid, email, option, user_new_rates);

    return res.status(response?.success ? 200 : 400).json({ msg: !response?.success ? response?.msg : "", data: { url: response?.success ? response?.url : "" }, status: response?.success ? "success" : "error" })

    // https://brivas.io/dashboard
})

exports.shareMainBalance = catchAsync(async (req, res, next) => {
    const missing = pExCheck(req.body, [P.type, P.amount])
    if (missing.length > 0) {
        return next(new AppError(400, `Missing parameters`))
    }
})



exports.getTransactions = catchAsync(async (req, res, next) => {
    const user_id = req?.user?.id;
    const { page } = req?.query;
    let page_ = 0;
    if (!page || Number(page_) <= 0) {
        page_ = 0;
    } else {
        page_ = page - 1;
    }

    const limit = 10;
    const offset = page_ * limit;

    const [trxs_, count_] = await Promise.allSettled([await fetchTransactions(user_id, limit, offset), await countTransactionsForPages(user_id)]);
    // console.log('trxs_ :::', trxs_);
    // console.log('count_', count_);

    const trxs = trxs_.value || [];

    const total = Math.ceil(count_.value / limit);

    return res.status(200).json({ status: 'success', msg: "", data: { trxs, total } });
})

exports.paymentWebhook = catchAsync(async (req, res, next) => {
    res.status(200).json({ msg: 'recieved' });
    const signature = crypto.createHmac('sha512', process.env.BR_PAY_ID).update(JSON.stringify(req.body)).digest('hex');
    console.log("paymentWebhook ::: body :::", req?.body);
    console.log("signature here:::",signature, "\n", req.headers["br-x-signature"])

    if (signature === req.headers["br-x-signature"]) {
        // res.status(200)

        const event = req.body?.event;
        const data = req.body?.data;
        const queries = []
        if (event == "charge.success") {
            // console.log("meta::::",data.metadata)
            console.log(
                data.metadata?.user, data.metadata?.promotional, data.metadata?.transactional, data.metadata?.call, data.amount/100
            )
            queries.push(
                // topUpUserBalanceLive(data.metadata?.user, Number(data.metadata?.units)), 
                updateTransaction(data?.metadata?.trxId, "Success"), 
                // add_user_bucket(data.metadata?.user, data.metadata?.promotional, data.metadata?.transactional, Number(data.metadata?.units))
                
                add_user_bucket(data.metadata?.user, data.metadata?.promotional, data.metadata?.transactional, data.metadata?.call, Number(data.amount)/100)
            )

            const settled = await Promise.allSettled(queries)
            settled.forEach(item => {
                console.log("promise::::: Payment::::response::::")
                console.log(item.status)
                console.log(item.reason)
            })

            // put an event trigger here for  pushing the transaction to zoho.
        } else {
            await updateTransaction(data?.metadata?.trxId, "Failed")
        }

    }

    // return success({}, "testing webhook distribution")
})

exports.setThreshold = catchAsync(async (req, res, next) => {

    // logic -> create cronjob to check every 2 days for  balances that have exceeded said threshold
    // -> set a reminder limit of 5
    // -> once balance is topped up, reset their threshold activity
    const user_id = req?.user?.id

    const missing = pExCheck(req?.body, P.threshold)
    if (missing.length > 0) {
        return next(new AppError(400, `Missing fields: ${missing.toLocaleString()}`))
    }

    const new_threshold = Number(req?.body?.threshold)

    await setBalanceThreshold(user_id, new_threshold)

    return res.status(200).json({ "msg": "Balance threshold updated successfully", "status": "success" })


})

exports.checkAccountsForThreshold = async () => { //add this to cronjob
    let count = 0
    let toRun = true
    do {
        const current_users = await get_users([P.email, P.balance, P.balance_threshold, P.username], count)
        if (current_users.length > 0) {
            current_users.forEach(
                (user) => {
                    if (user.balance < user?.balance_threshold) {
                        try {
                            sendEmail("Low Unit On BRIVAS", user?.email, `
                                <!DOCTYPE html>
                                    <html lang="en">
                                    <head>
                                    <meta charset="UTF-8">
                                    <meta name="viewport" content="width=device-width, initial-scale=1.0">
                                    <title>Low Balance Alert</title>
                                    <style>
                                        body {
                                        font-family: 'Arial', sans-serif;
                                        background-color: #f4f5f7;
                                        margin: 0;
                                        padding: 0;
                                        color: #333;
                                        }
                                        .container {
                                        max-width: 600px;
                                        margin: 30px auto;
                                        background: #fff;
                                        border-radius: 10px;
                                        box-shadow: 0 4px 15px rgba(0, 0, 0, 0.2);
                                        overflow: hidden;
                                        }
                                        .header {
                                        background-color: rgba(64, 25, 109, 1);
                                        color: #fff;
                                        text-align: center;
                                        padding: 20px;
                                        }
                                        .header h1 {
                                        font-size: 24px;
                                        margin: 0;
                                        }
                                        .image-container {
                                        text-align: center;
                                        padding: 20px;
                                        }
                                        .image-container img {
                                        max-width: 100%;
                                        height: auto;
                                        border-radius: 8px;
                                        }
                                        .content {
                                        padding: 20px;
                                        text-align: center;
                                        }
                                        .content p {
                                        font-size: 16px;
                                        line-height: 1.6;
                                        margin: 15px 0;
                                        }
                                        .content .balance {
                                        font-size: 18px;
                                        font-weight: bold;
                                        color: #e63946;
                                        }
                                        .button-container {
                                        text-align: center;
                                        margin: 20px 0;
                                        }
                                        .button {
                                        background-color: rgba(64, 25, 109, 1);
                                        color: #fff;
                                        text-decoration: none;
                                        padding: 12px 25px;
                                        border-radius: 5px;
                                        font-size: 16px;
                                        transition: background-color 0.3s ease;
                                        }
                                        .button:hover {
                                        background-color: #003d80;
                                        }
                                        .footer {
                                        background-color: #f8f9fa;
                                        text-align: center;
                                        padding: 15px;
                                        font-size: 14px;
                                        color: #6c757d;
                                        }
                                    </style>
                                    </head>
                                    <body>
                                    <div class="container">
                                        <!-- Header Section -->
                                        <div class="header">
                                        <h1>Low Balance Alert</h1>
                                        </div>

                                        <!-- Image Section -->
                                        <div class="image-container">
                                        <img src="/alarm.gif" alt="Low Balance">
                                        </div>

                                        <!-- Content Section -->
                                        <div class="content">
                                        <p>Hi <strong>${user?.username}</strong>,</p>
                                        <p>Your account balance has fallen below the minimum threshold of <span class="balance">${user?.balance_threshold}</span>.</p>
                                        <p>Your current balance is <span class="balance">${user?.balance}</span>.</p>
                                        </div>

                                        <!-- Button Section -->
                                        <div class="button-container">
                                        <a href="${payment_link}" class="button">Recharge Now</a>
                                        </div>

                                        <!-- Footer Section -->
                                        <div class="footer">
                                        <p>If you have any questions, feel free to contact our support team at <a href="mailto:${SUPPORT_MAIL}">${SUPPORT_MAIL}</a>.</p>
                                        <p>&copy; 2024 [Billyronks Global ltd]. All rights reserved.</p>
                                        </div>
                                    </div>
                                    </body>
                                    </html>
                                ` ) //not finished with this... remains the temmplate to be sent
                        } catch (err) {

                        }
                    }
                }

            )
        } else {
            toRun = false
        }

        count++
    } while (toRun)

}

// move the document part to utils for  better structure.
exports.generateAccountStatement = catchAsync(async (req, res, next) => {
    const user_id = req?.user?.id;
    const { email, startDate, endDate } = req.body;

    // Validate required fields
    const requiredFields = ['email', 'startDate', 'endDate'];
    const missing = pExCheck(req.body, requiredFields);
    if (missing.length > 0) {
        return next(new AppError(400, `Missing fields: ${missing.toLocaleString()}`));
    }

    // Validate date format
    const startDateObj = new Date(startDate);
    const endDateObj = new Date(endDate);

    if (isNaN(startDateObj.getTime()) || isNaN(endDateObj.getTime())) {
        return next(new AppError(400, "Invalid date format. Please use YYYY-MM-DD format"));
    }

    if (startDateObj > endDateObj) {
        return next(new AppError(400, "Start date cannot be after end date"));
    }

    // Fetch transactions within the date range
    const transactions = await fetchTransactionsByDateRange(user_id, startDate, endDate);

    if (!transactions || transactions.length === 0) {
        return next(new AppError(404, "No transactions found within the specified date range"));
    }

    // Generate PDF statement
    const statement_dir = "./statements";
    if (!fs.existsSync(statement_dir)) fs.mkdirSync(statement_dir);
    const fileName = `account_statement_${user_id}_${new Date().getTime()}.pdf`;
    const filePath = `${statement_dir}/${fileName}`;

    const doc = new PDFDocument();
    const fileStream = fs.createWriteStream(filePath);

    doc.pipe(fileStream);

    // Add company logo and header
    doc.fontSize(20).text('BRIVAS Account Statement', { align: 'center' });
    doc.moveDown();

    // Add statement period
    doc.fontSize(12).text(`Statement Period: ${startDate} to ${endDate}`, { align: 'center' });
    doc.moveDown();

    // Add user information
    doc.fontSize(12).text(`Account: ${req.user.username || req.user.email}`);
    doc.text(`Generated on: ${new Date().toLocaleString()}`);
    doc.moveDown();

    // Create transaction table
    const tableRows = [];
    let totalAmount = 0;

    transactions.forEach((transaction, index) => {
        tableRows.push([
            index + 1,
            new Date(transaction.created_at).toLocaleString(),
            transaction.transaction_type || 'N/A',
            transaction.description || 'N/A',
            transaction.status,
            `₦${transaction.amount.toFixed(2)}`
        ]);

        if (transaction.status === 'Success') {
            totalAmount += parseFloat(transaction.amount);
        }
    });

    const table = {
        title: "Transaction History",
        headers: ['S/N', 'Date', 'Type', 'Description', 'Status', 'Amount'],
        rows: tableRows
    };

    doc.table(table, { width: 500 });
    doc.moveDown();

    // Add summary
    doc.fontSize(12).text(`Total Transactions: ${transactions.length}`);
    doc.text(`Total Amount: ₦${totalAmount.toFixed(2)}`);

    // Add footer
    doc.moveDown();
    doc.fontSize(10).text('This is an electronically generated statement and does not require a signature.', { align: 'center' });
    doc.text('For any queries, please contact our support team at ' + SUPPORT_MAIL, { align: 'center' });

    doc.end();

    // Wait for the PDF to be fully written
    fileStream.on("finish", async () => {
        try {
            // Send email with the statement
            const emailSent = await sendStatementEmail(email, req.user.username, startDate, endDate, filePath);

            if (emailSent) {
                return res.status(200).json({
                    status: "success",
                    msg: "Account statement has been sent to your email"
                });
            } else {
                return next(new AppError(500, "Failed to send account statement email"));
            }
        } catch (error) {
            return next(new AppError(500, "Error generating account statement: " + error.message));
        } finally {
            // Clean up the file after sending
            setTimeout(() => {
                if (fs.existsSync(filePath)) {
                    fs.unlinkSync(filePath);
                }
            }, 5000);
        }
    });
});

// Helper function to fetch transactions by date range
const fetchTransactionsByDateRange = async (userId, startDate, endDate) => {

    // Validate date format
    const startDateObj = new Date(startDate);
    const endDateObj = new Date(endDate);

    if (isNaN(startDateObj.getTime()) || isNaN(endDateObj.getTime())) {
        return next(new AppError(400, "Invalid date format. Kindly use YYYY-MM-DD format"));
    }

    if (startDateObj > endDateObj) {
        return next(new AppError(400, "Start date cannot be after end date"));
    }

    try {

        // Fetch transactions within the date range
        const transactions = await transactionsByDateRange(userId, startDate, endDate);

        if (!transactions || transactions.length === 0) {
            return next(new AppError(404, "No transactions found within the specified date range"));
        }

        return transactions;


    } catch (error) {
        console.error("Error fetching transactions by date range:", error);
        throw error;
    }
};

// Helper function to send statement email
const sendStatementEmail = async (email, username, startDate, endDate, filePath) => {
    try {
        const formattedStartDate = new Date(startDate).toLocaleDateString();
        const formattedEndDate = new Date(endDate).toLocaleDateString();

        const emailTemplate = `
        <!DOCTYPE html>
        <html lang="en">
        <head>
            <meta charset="UTF-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <title>Account Statement</title>
            <style>
                body {
                    font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
                    background-color: #f9f9f9;
                    margin: 0;
                    padding: 0;
                    color: #333;
                }
                .container {
                    max-width: 650px;
                    margin: 30px auto;
                    background: #ffffff;
                    border-radius: 12px;
                    box-shadow: 0 5px 20px rgba(0, 0, 0, 0.1);
                    overflow: hidden;
                }
                .header {
                    background: linear-gradient(135deg, rgba(64, 25, 109, 1) 0%, #0077cc 100%);
                    color: white;
                    padding: 30px 20px;
                    text-align: center;
                }
                .logo {
                    max-width: 150px;
                    margin-bottom: 15px;
                }
                .header h1 {
                    margin: 0;
                    font-size: 28px;
                    font-weight: 600;
                }
                .content {
                    padding: 30px;
                    color: #555;
                }
                .greeting {
                    font-size: 18px;
                    margin-bottom: 20px;
                    color: #333;
                }
                .statement-info {
                    background-color: #f5f9ff;
                    border-left: 4px solid rgba(64, 25, 109, 1);
                    padding: 15px;
                    margin: 20px 0;
                    border-radius: 4px;
                }
                .statement-info p {
                    margin: 8px 0;
                    font-size: 16px;
                }
                .highlight {
                    color: rgba(64, 25, 109, 1);
                    font-weight: 600;
                }
                .button-container {
                    text-align: center;
                    margin: 30px 0;
                }
                .button {
                    display: inline-block;
                    background-color: rgba(64, 25, 109, 1);
                    color: white;
                    text-decoration: none;
                    padding: 12px 30px;
                    border-radius: 50px;
                    font-size: 16px;
                    font-weight: 500;
                    transition: all 0.3s ease;
                }
                .button:hover {
                    background-color: #003d80;
                    transform: translateY(-2px);
                    box-shadow: 0 5px 15px rgba(0, 0, 0, 0.1);
                }
                .note {
                    background-color: #fff8e6;
                    border-left: 4px solid #ffc107;
                    padding: 15px;
                    margin: 20px 0;
                    border-radius: 4px;
                    font-size: 14px;
                }
                .footer {
                    background-color: #f5f5f5;
                    padding: 20px;
                    text-align: center;
                    font-size: 14px;
                    color: #777;
                }
                .social-links {
                    margin: 15px 0;
                }
                .social-links a {
                    display: inline-block;
                    margin: 0 10px;
                    color: rgba(64, 25, 109, 1);
                    text-decoration: none;
                }
            </style>
        </head>
        <body>
            <div class="container">
                <div class="header">

                    <h1>Account Statement</h1>
                </div>
                
                <div class="content">
                    <p class="greeting">Hello <strong>${username || email}</strong>,</p>
                    
                    <p>Your account statement has been generated as requested. Please find the details below:</p>
                    
                    <div class="statement-info">
                        <p><strong>Statement Period:</strong> <span class="highlight">${formattedStartDate} to ${formattedEndDate}</span></p>
                        <p><strong>Generated On:</strong> ${new Date().toLocaleString()}</p>
                        <p><strong>Account:</strong> ${email}</p>
                    </div>
                    
                    <p>We have attached a PDF document containing your detailed transaction history for the specified period. Kindly review it at your convenience.</p>
                    
                    <div class="button-container">
                        <a href="https://brivas.io/dashboard" class="button">View Dashboard</a>
                    </div>
                    
                    <div class="note">
                        <p><strong>Note:</strong> This is an electronically generated statement and does not require a signature. If you did not request this statement or notice any discrepancies, please contact our support team immediately.</p>
                    </div>
                </div>
                
                <div class="footer">
                    <p>If you have any questions, please contact our support team at <a href="mailto:${SUPPORT_MAIL}">${SUPPORT_MAIL}</a>.</p>
                    
                    <div class="social-links">
                        <a href="https://twitter.com/brivasio">Twitter</a> |
                        <a href="https://facebook.com/brivasio">Facebook</a> |
                        <a href="https://linkedin.com/company/brivasio">LinkedIn</a>
                    </div>
                    
                    <p>&copy; ${new Date().getFullYear()} Billyronks Global Ltd. All rights reserved.</p>
                </div>
            </div>
        </body>
        </html>
        `;

        // Send email with attachment
        await sendEmail(
            "Your BRIVAS Account Statement",
            email,
            emailTemplate,
            [
                {
                    filename: 'account_statement.pdf',
                    path: filePath
                }
            ]
        );

        return true;
    } catch (error) {
        console.error("Error sending statement email:", error);
        return false;
    }
};


