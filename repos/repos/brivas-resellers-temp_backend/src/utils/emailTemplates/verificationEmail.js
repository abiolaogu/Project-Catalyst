function verificationEmail(email, verificationLink, reseller) {
    return `
      <!DOCTYPE html>
      <html>
        <head>
          <style>
            body {
              font-family: Arial, sans-serif;
              line-height: 1.6;
              color: #333333;
              margin: 0;
              padding: 0;
            }
            .email-container {
              width: 100%;
              max-width: 600px;
              margin: 0 auto;
              border: 1px solid #ddd;
              padding: 20px;
              background-color: #f9f9f9;
            }
            .header {
              text-align: center;
              background-color:  ${reseller.primaryColor ? reseller.primaryColor :  "#FFF000"};
              color: white;
              padding: 10px 0;
              border-bottom: 1px solid #ddd;
            }
            .content {
              margin: 20px 0;
              text-align: justify;
              text-justify: inter-word;
            }
            .button {
              display: inline-block;
              background-color:  ${reseller.primaryColor ? reseller.primaryColor :  "#FFF000"};
              color: white;
              text-decoration: none;
              padding: 10px 20px;
              border-radius: 5px;
              font-size: 16px;
              margin-top: 20px;
            }
            .button:hover {
              background-color: ${reseller.secondaryColor ? reseller.secondaryColor : "#FFFF00"};
            }
            .footer {
              text-align: center;
              font-size: 12px;
              color: #666666;
              margin-top: 20px;
            }
          </style>
        </head>
        <body>
          <div class="email-container">
            <div class="header">
              <h2>Email Verification</h2>
            </div>
            <div class="content">
              <p>Hi ${email},</p>
              <p>Thank you for signing up on <b>${reseller.resellerName}</b>! Please verify your email address by clicking the button below:</p>
              <a href="${verificationLink}" class="button">Verify Email</a>
              <p>If the button above is not working for you, copy this <i>${verificationLink}</i> and paste it on your browser </p>
              <p>If you did not sign up, please ignore this email.</p>
            </div>
            <div class="footer">
              <p>${reseller.copy}</p>
            </div>
          </div>
        </body>
      </html>
    `;
}
  
module.exports = verificationEmail;  