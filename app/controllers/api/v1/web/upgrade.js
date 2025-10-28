var Users = require('../../../../models/users.js');
var Referrals = require('./referrals.js');
const {
  commonFunctions,
  db,
  validation
} = global;
var commonSettings = require('./../../../../../config/settings.json');

var postmark = require("postmark");
var client = new postmark.ServerClient(commonSettings.postmark_client_id);
const stripe = require('stripe')(commonSettings.stripe_secret_key);
const redirectDashboardUrl = commonSettings.dashboard_url;

module.exports = function (router) {
  router.post('/upgrade-plan', asyncMiddleware(async (req, res, next) => {
    let userInfo = req.user
    let newPlan = req.body.newPlan
    // let cardInfo = req.body.card

    if (!userInfo.stripeCustomerId) {
      // let tokenStripe = await stripe.tokens.create({
      //   card: {
      //     number: cardInfo.cardNumber,
      //     exp_month: cardInfo.expiryDate.split('/')[0],
      //     exp_year: 20 + cardInfo.expiryDate.split('/')[1],
      //     cvc: cardInfo.cvv
      //   }
      // });

      let customerStripe = await stripe.customers.create({
        description: 'Customer for ' + userInfo.email,
        source: req.body.token.id,
        email: userInfo.email
      })
      userInfo.stripeCustomerId = customerStripe.id

    }

    if (userInfo.paymentToken) {
      var getCurrentSubscription = await stripe.subscriptions.retrieve(userInfo.paymentToken)
      let deleteCurrentSubscription
      if (getCurrentSubscription) {
        deleteCurrentSubscription = await stripe.subscriptions.del(userInfo.paymentToken)
      }
    }

    let upgradeNewPlan = await stripe.subscriptions.create({
      customer: userInfo.stripeCustomerId,
      items: [{
        plan: newPlan.stripePlanId,
      }, ]
    })
    userInfo.paymentToken = upgradeNewPlan.id
    userInfo.plan = newPlan._id
    let streams = await db.Streams.find({
      user: userInfo._id,
      status: 'publish'
    })
    let orders = await db.Orders.find({
      user: userInfo._id,
      status: 'completed'
    })
    if (newPlan.apiLimit.videoViews >= userInfo.videoViews && newPlan.apiLimit.maxVideos >= streams.length && newPlan.apiLimit.transactions >= orders.length) {
      userInfo.apiLimits = {
        videoViewsLimitReached: false,
        transactionsLimitReached: false,
        maxVideosLimitReached:false
      }
    }
    let userUpdated = await db.Users.findByIdAndUpdate(userInfo._id, userInfo, {
      new: true
    }).populate("plan");

    res.http200({
      user: userUpdated
    });
  }))
}
