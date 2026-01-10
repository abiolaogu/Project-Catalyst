function resetPasswordEmail(email, resetLink, reseller) {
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
              background-color: ${reseller.primaryColor};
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
              background-color:  ${reseller.primaryColor};
              color: white;
              text-decoration: none;
              padding: 10px 20px;
              border-radius: 5px;
              font-size: 16px;
              margin-top: 20px;
            }
            .button:hover {
              background-color:  ${reseller.secondaryColor};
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
              <h2>Password Reset Request</h2>
            </div>
            <div class="content">
              <p>Hi ${email},</p>
              <p>We received a request to reset your password on <b>${reseller.resellerName}</b>. Click the button below to reset it:</p>
              <a href="${resetLink}" class="button">Reset Password</a>
              <p>If the button above is not working for you, copy this <i>${resetLink}</i> and paste it on your browser </p>
              <p>If you did not request a password reset, please ignore this email.</p>
            </div>
            <div class="footer">
              <p>${reseller.copy}</p>
            </div>
          </div>
        </body>
      </html>
    `;
  }
  
  module.exports = resetPasswordEmail;
  