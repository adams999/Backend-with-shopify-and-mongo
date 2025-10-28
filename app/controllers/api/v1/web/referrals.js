const {
  commonFunctions,
  db,
  validation
} = global;
var ObjectId = require('mongodb').ObjectId;
var commonSettings = require('./../../../../../config/settings.json');
const stripe = require("stripe")(commonSettings.stripe_secret_key);
const _ = require('lodash')
const redirectDashboardUrl = commonSettings.dashboard_url;
var mailer = require("./../../../../lib/mailer/emails");


module.exports = {
  processReferral: async function (referringUser, referralCode) {


    referringUser.generatedReferrals.pull(referralCode);


    console.log("PROCESSING REFERRING USER:", referringUser.plan,commonSettings.proPlanId);

    if (referringUser.plan.title == "Starter") //If user was on starter plan, upgrade them to Pro
    {
      referringUser.plan = ObjectId(commonSettings.proPlanId);
      referringUser.isFreeUpgradeApplied = true;
      referringUser.isApiLimitReached = false;
    }

    var rewardDays = 30;

    if (referringUser.plan.title == "Pro Plus")
      rewardDays = 30;
    else
      rewardDays = 90;


    if (referringUser.rewardDays >= 730) {
      return;
    } else if ((referringUser.rewardDays) + rewardDays >= 730) {
      user.rewardDays = 730;
      referringUser.activatedReferrals.push(makeReferralObject(referralCode, rewardDays, null));
    } else {
      referringUser.activatedReferrals.push(makeReferralObject(referralCode, rewardDays, null));


      console.log("TOKEN:", referringUser.paymentToken);
      if (referringUser.paymentToken) //Halt subscriptions for non-starter plan users
      {
        console.log("CANCELLING SUB");
        try {
          var subCancellationReponse = await stripe.subscriptions.del(referringUser.paymentToken);
          console.log(subCancellationReponse);
          referringUser.paymentToken = null;
        } catch (e) {
          throw e;
        }

      }

      referringUser.rewardDays += rewardDays;
    }



    await referringUser.save();



  },

  validateReferralCode: async function (code) {
    var user = await db.Users.findOne({
      generatedReferrals: code
    }).populate("plan");
    //console.log("FOUND:",user);
    return user;
  }
}

function makeReferralObject(referralCode, rewardDays, awardee) {
  return {
    date: Date.now(),
    code: referralCode,
    awardee: awardee,
    reward: rewardDays
  };

}
