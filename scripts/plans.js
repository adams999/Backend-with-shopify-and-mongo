const {

  _,
  moment,
  validation,
  commonFunctions
} = global;

var db = require('../app/models/index');

var plansData = {
    
    plan1:{

    title: "Starter",
    subscriptionFee: 0,
    transactionFee: 8,
    reguler: 6,
    apiLimit: {
      videoViews: 1000,
      transactions: 100,
      maxVideos: 5
    },
    stripePlanId: "plan_F47PfYgdtkZAiX"
  },
  plan2:{
    title: "Pro",
    subscriptionFee: 99,
    transactionFee: 6,
    reguler: 6,
    apiLimit: {
      videoViews: 10000,
      transactions: 1000,
      maxVideos: 10
    },
    stripePlanId: "plan_F17nTwlQy1ia0v"
  },
  plan3:{
    title: "Pro Plus",
    subscriptionFee: 199,
    transactionFee: 4,
    reguler: 6,
    apiLimit: {
      videoViews: 100000,
      transactions: 10000,
      maxVideos: 25
    },
    stripePlanId: "plan_F47PdYydZFngJR"
  }
}


module.exports = function () {
  var createPlan = async () => {
    let plansDataCheck = await db.Plans.find({
      deleted: false
    })
    let plans
    if (!plansDataCheck.length) {
      plan1 = await db.Plans.create(plansData.plan1)
      plan2 = await db.Plans.create(plansData.plan2)
      plan3 = await db.Plans.create(plansData.plan3)
    }
    return plans
  }
  createPlan();
}
