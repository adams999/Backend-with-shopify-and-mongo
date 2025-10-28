var Users = require('../../../../models/users.js');
const {
  commonFunctions,
  db,
  validation
} = global;
var commonSettings = require('./../../../../../config/settings.json');

module.exports = function (router) {


  router.get('/get-plans', asyncMiddleware(async (req, res, next) => {
    let plans = await db.Plans.find({
      deleted: false,
      title: { $nin: ["Enterprise", "Custom Plan 1 (Unlimited)"] }
    }).sort({ subscriptionFee: 1 });
    res.http200({
      plans: plans
    });
  }))


  router.get('/get-plan-by-user/:userId', asyncMiddleware(async (req, res, next) => {
    let user = await db.Users.findOne({
      _id: req.params.userId,
      deleted: false
    });
    if (!user) {
      throw "User not found"
    }
    let plan = await db.Plans.findOne({
      _id: user.plan,
      deleted: false
    });
    res.http200({
      plan: plan
    });
  }))

  router.post('/create-plan', asyncMiddleware(async (req, res, next) => {
    if (!req.body) {
      throw "Plans Empty"
    }
    let plans = await db.Plans.create(req.body);
    res.http200({
      plans: plans
    });
  }))

  router.get('/create-plans', asyncMiddleware(async (req, res, next) => {
    var plansData = [
      {
        title: "Starter",
        subscriptionFee: 5,
        transactionFee: 8,
        reguler: 6,
        apiLimit: {
          videoViews: 1000,
          transactions: 100
        },
        stripePlanId: "plan_F47PfYgdtkZAiX"
      },
      {
        title: "Pro",
        subscriptionFee: 10,
        transactionFee: 8,
        reguler: 6,
        apiLimit: {
          videoViews: 10000,
          transactions: 1000
        },
        stripePlanId: "plan_F17nTwlQy1ia0v"
      },
      {
        title: "Pro Plus",
        subscriptionFee: 25,
        transactionFee: 8,
        reguler: 6,
        apiLimit: {
          videoViews: 100000,
          transactions: 10000
        },
        stripePlanId: "plan_F47PdYydZFngJR"
      }
    ];
    let plans = await db.Plans.create(plansData)
    res.http200({
      plans: plans
    });
  }))

}
