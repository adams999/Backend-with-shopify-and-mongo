const {
    commonFunctions,
    db,
    validation
  } = global;
  var mongoose = require('mongoose');
  var ObjectId = require('mongodb').ObjectId; 
  const _ = require('lodash')
var commonSettings = require('./../../../../../config/settings.json');
const stripe = require('stripe')(commonSettings.stripe_secret_key);

module.exports = function (router) 
{

    router.get('/update-rewards', asyncMiddleware(async (req, res, next) => 
    {
       console.log("COMPUTING REWARDS");
        let users = await db.Users.find({
            "rewardDays":{"$ne":0}
          }).populate('plan')
        
        users.forEach(async user => 
        {

            console.log("REWARD DAYS:",user.rewardDays);
            if(user.rewardDays>1)
            {
                user.rewardDays-=1;
            }
            else //Last day of freeloading. Time to end the party
            {
                console.log("LAST DAY OF FREELOADING");
                if(user.isFreeUpgradeApplied)//If a Starter user was upgraded to Pro, time for them to go back to the slums
                {
                    console.log("DOWNGRADING");
                    user.plan=ObjectId("5cdad65d246ce20e9cb7baab");
                    user.isFreeUpgradeApplied=false;
                }
                else //Otherwise the user was a Pro/ProPlus User, time to re-sub
                {
                    console.log("RE-SUBBING");
                    let chargeCustomer = await stripe.subscriptions.create({
                        customer: user.stripeCustomerId,
                        items: [{
                          plan: user.plan.stripePlanId
                        }, ]
                      })
                    user.paymentToken=chargeCustomer.id;
                }
                user.rewardDays-=1;

            }
            await user.save();
         
        });
        
          res.http200({
            message: "success"
        })
    }))
    
  
}

