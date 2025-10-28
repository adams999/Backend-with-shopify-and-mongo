var Users = require('../../../../models/users.js');
var Referrals = require('./referrals.js');
const {
  commonFunctions,
  db,
  validation
} = global;
var mailer = require('./../../../../lib/mailer/emails')
var commonSettings = require('./../../../../../config/settings.json');

var postmark = require("postmark");
var client = new postmark.ServerClient(commonSettings.postmark_client_id);
const stripe = require('stripe')(commonSettings.stripe_secret_key);
const redirectDashboardUrl = commonSettings.dashboard_url;

module.exports = function (router) {
    router.post('/send-contact-us-email', asyncMiddleware(async (req, res, next) => {
        let contactInfo = req.body
        mailer.sendContactUsEmail({
            name: contactInfo.contactName,
            senderEmail: contactInfo.contactEmail,
            contactMessage: contactInfo.contactMessage
        })
        res.http200({
            message: "Contact us email sent to " + commonSettings.email_id,
          })
    }))
}