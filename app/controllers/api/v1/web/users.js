var Users = require('../../../../models/users.js');
var Referrals = require('./referrals.js');
const {
  commonFunctions,
  db,
  validation
} = global;
var commonSettings = require('./../../../../../config/settings.json');
let mailer = require('./../../../../lib/mailer/emails');
const {
  passwordLengthChecker,
  passwordConfirmation,
  changePassword
} = require('./../../../../lib/middlewares/passwordValidator');
var postmark = require("postmark");
var client = new postmark.ServerClient(commonSettings.postmark_client_id);
const stripe = require('stripe')(commonSettings.stripe_secret_key);
const redirectDashboardUrl = commonSettings.dashboard_url;
const basePath = commonSettings.base_path;
const companyEmail = commonSettings.email_id;

module.exports = function (router) {

  router.post('/sign-up', asyncMiddleware(validation.signUp), asyncMiddleware(async (req, res, next) => {
    if (!Object.keys(req.body).length) {
      throw "Please enter mentioned information."
    }
    var referralCode = req.body.referralCode;
    var shop = req.body.shop;
    let accountBody = {}
    let accountCheck
    if (referralCode) {
      var referringUser = await Referrals.validateReferralCode(referralCode);
      if (!referringUser) {
        throw "Incorrect Referral Code";
      } else {
        await Referrals.processReferral(referringUser, referralCode);
      }
    }

    let cardToken = req.body.cardToken;

    // if (req.body.selectedPlan != "Starter") {

      console.log('------------------------------------');
      console.log(cardToken);
      console.log('------------------------------------');

      req.body.paymentToken = cardToken.id;

      let customerStripe = await stripe.customers.create({
        description: 'Customer for ' + req.body.email,
        source: cardToken.id,
        email: req.body.email
      })

      console.log('------------------------------------');
      console.log(customerStripe);
      console.log('------------------------------------');

      req.body.stripeCustomerId = customerStripe.id;

      let chargeCustomer = await stripe.subscriptions.create({
        customer: customerStripe.id,
        items: [{
          plan: req.body.stripePlanId,
        },]
      })
      req.body.paymentToken = chargeCustomer.id;
    // }

    req.body.password = commonFunctions.getHashedPassword(req.body.password);
    req.body.role = 'streamer';
    let user = await db.Users.create(req.body)

    if (!user) {
      throw "SignUp process not completed"
    }
    if (shop) {
      accountBody = {
        domain: shop,
        deleted: false
      }
      accountCheck = await db.Accounts.findOne(accountBody)
      if (accountCheck) {
        let updateAccount = await db.Accounts.findByIdAndUpdate(accountCheck._id, {
          userId: user._id
        })
        console.log("Account Updated", updateAccount)
      }
    }

    let token = commonFunctions.createToken({
      _id: user._id,
      email: user.email,
      password: user.password,
      model: 'Users'
    });

    client.sendEmailWithTemplate({
      "From": companyEmail,
      "To": user.email,
      "TemplateAlias": "invitation",
      "TemplateModel": {
        "product_name": "SimuStream",
        "selected_plan": req.body.selectedPlan,
        "product_url": redirectDashboardUrl + "/list-streams",
        "name": user.firstName,
        "action_url": basePath + "/api/v1/web/users/verify-email?verified=true&id=" + user._id,
        "company_name": "SimuStream",
        "company_address": "USA",
        "invite_sender_name": "SimuStream",
        "invite_sender_organization_name": "invite_sender_organization_name_Value",
        "support_email": "support_email_Value",
        "live_chat_url": "live_chat_url_Value",
        "help_url": "help_url_Value"
      }
    });

    res.http200({
      message: "Account created successFully",
      token: token,
      user
    })
  }))

  router.post('/sign-in', asyncMiddleware(async (req, res, next) => {
    var shop = req.body.shop;
    let user = await db.Users.findOne({
      email: req.body.email,
      password: commonFunctions.getHashedPassword(req.body.password),
      deleted: false
    })
    if (!user) {
      throw "Invalid Credentials"
    }

    if (user.role === 'admin') {
      throw "Invalid Credentials";
    }

    // let updateUser = await db.Users.findByIdAndUpdate(user._id, { isActive: true })

    let token = commonFunctions.createToken({
      _id: user._id,
      email: user.email,
      password: user.password,
      model: 'Users'
    });
    if (shop) {
      accountBody = {
        domain: shop,
        deleted: false
      }
      accountCheck = await db.Accounts.findOne(accountBody)
      if (accountCheck) {
        let updateAccount = await db.Accounts.findByIdAndUpdate(accountCheck._id, {
          userId: user._id
        })
        console.log("Account Updated", updateAccount)
      }
    }
    res.http200({
      message: "Login SuccessFully",
      token: token,
    })
  }))

  router.get('/verify-email', asyncMiddleware(async (req, res, next) => {

    let updatedUser = await db.Users.findOneAndUpdate({
      _id: req.query.id
    }, {
      isActive: req.query.verified
    }, {
      new: true
    });

    res.redirect(redirectDashboardUrl + '/list-streams?message=Account verified successfully.');

  }))

  router.get('/me', asyncMiddleware(async (req, res, next) => {
    let user = await db.Users.findOne({
      _id: req.user._id
    }).populate("plan");
    res.http200({
      user: user
    });
  }))

  router.get('/check-web-hook/:id', asyncMiddleware(async (req, res, next) => {
    let user = await db.Users.findOne({
      _id: req.params.id
    })
    res.http200({
      user: user
    });
  }))


  router.post('/re-send-email', asyncMiddleware(async (req, res, next) => {
    let user = await db.Users.findOne({
      _id: req.user._id
    });

    client.sendEmailWithTemplate({
      "From": companyEmail,
      "To": user.email,
      "TemplateAlias": "invitation",
      "TemplateModel": {
        "product_name": "SimuStream",
        "selected_plan": req.body.selectedPlan,
        "product_url": redirectDashboardUrl + "/list-streams",
        "name": user.firstName,
        "action_url": basePath + "/api/v1/web/users/verify-email?verified=true&id=" + user._id,
        "company_name": "SimuStream",
        "company_address": "USA",
        "invite_sender_name": "SimuStream",
        "invite_sender_organization_name": "invite_sender_organization_name_Value",
        "support_email": "support_email_Value",
        "live_chat_url": "live_chat_url_Value",
        "help_url": "help_url_Value"
      }
    });

    res.http200({
      user: user,
      message: "Email resent to " + user.email + "."
    });
  }))

  router.put('/update-user/:id', asyncMiddleware(async (req, res, next) => {
    
	let user = req.body
    delete user.email
    delete user.password

	 let url;
	 let source;
	 if (req.body.pq_type === 'video') {
		 source = req.body.pq_source_video;
		if (source === 'url') {
			url = req.body.from_url
		} else if (source === 'computer') {
			url = req.body.from_pc
		} else {
			url = req.body.from_youtube
		}
	 } else {
		source = req.body.pq_source_image;
		if (source === 'url') {
			url = req.body.from_url
		} else {
			url = req.body.from_pc
		} 
	 }

	 let endStream = {
		type: req.body.pq_type,
		source: source,
		url:  url,
		mime: "video/*"
	 }
	 let user2 = {
		 ...user,
		 endStream
	 }
	// console.log("Response >>>>>>>>>>>>>>>>>>>>>>> \n",user);
    let userUpdated = await db.Users.findByIdAndUpdate(req.params.id, user2, {
      new: true
    });
    res.http200({
      user: userUpdated
    });
  }))

  router.post('/send-referral-code', asyncMiddleware(async (req, res, next) => {

    let randomInviteCode = commonFunctions.generateRandomCode(7)
    let referralData = req.body;
    if (referralData.referralEmail == req.user.email) {
      throw "Can't send invite to this email."
    }
    let updateUser = await db.Users.findByIdAndUpdate(req.user._id, {
      $addToSet: {
        invitedReferrals: referralData.referralEmail,
        generatedReferrals: randomInviteCode
      }
    }, {
      upsert: true
    })
    mailer.sendReferralInvite({
      name: req.user.firstName + " " + req.user.lastName,
      senderEmail: req.user.email,
      email: referralData.referralEmail,
      referralCode: randomInviteCode
    })
    res.http200({
      message: "Referral Code sent to " + referralData.referralEmail,
      user: updateUser,
    })
  }))

  router.get('/redeem-referral-code', asyncMiddleware(async (req, res, next) => {
    res.redirect(redirectDashboardUrl + '/subscription-plan?referralCode=' + req.query.referralCode);
  }))

  router.post('/forgot-password', asyncMiddleware(async (req, res, next) => {
    if (!req.body.email) {
      throw "Email is required."
    }
    let email = req.body.email;
    let user = await db.Users.findOne({
      email: email
    })
    if (!user) {
      throw "Email does not exist."
    }
    mailer.sendResetPasswordEmail({
      name: user.firstName + " " + user.lastName,
      senderEmail: user.email,
      actionUrl: redirectDashboardUrl + "/reset-password?id=" + user._id,
    })
    res.http200({
      message: "Reset password email sent."
    })
  }))

  router.put('/reset-password/:_id', [passwordLengthChecker, passwordConfirmation], asyncMiddleware(async (req, res, next) => {
    req.body.password = global.commonFunctions.getHashedPassword(req.body.newPassword)
    let updatedUser = await db.Users.findByIdAndUpdate(req.params._id, req.body, {
      new: true
    })
    let token = commonFunctions.createToken({
      _id: updatedUser._id,
      email: updatedUser.email,
      password: updatedUser.password,
      model: 'Users'
    });
    res.http200({
      message: "Password updated successfully.",
      token: token,
      user: updatedUser
    })
  }))

  router.put('/change-password', [passwordLengthChecker, passwordConfirmation, changePassword], asyncMiddleware(async (req, res, next) => {
    if (!req.user.isActive) {
      return res.http400("Please activate your account first.")
    }
    req.body.password = global.commonFunctions.getHashedPassword(req.body.newPassword)
    try {
      let updatedUser = await db.Users.findByIdAndUpdate(req.user._id, { password: req.body.password }, {
        new: true
      })
      if (!updatedUser) {
        throw 'User not found!'
      } else {
        res.http200({
          message: "Password updated successfully!",
          user: updatedUser
        })
      }
    } catch (error) {
      res.http400({
        message: "Password updation failed!",
        error
      })
    }
  }))

  router.put('/change-email', asyncMiddleware(async (req, res, next) => {
    if (!req.user.isActive) {
      return res.http400({
        error: {
          errorMessage: "Please activate your account first."
        }
      })
    }
    try {
      let user = await db.Users.findOneAndUpdate({
        _id: req.user._id,
        password: commonFunctions.getHashedPassword(req.body.currentPassword)
      }, {
        $set: { email: req.body.newEmail }
      }, {
        new: true
      })
      if (!user) {
        res.http400({
          error: {
            errorMessage: "Password incorrect!"
          }
        })
      } else {
        res.http200({
          message: "Email updated successfully!",
          user
        })
      }

    }
    catch (error) {
      let message = "Email updation failed!"
      if (error.code == 11000) { error.errorMessage = "Email already exists!" }
      res.http400({
        message,
        error
      })
    }
  }))
  router.get('/check-user-exists', asyncMiddleware(async (req, res, next) => {
    let user = await db.Users.findOne({
      $or: [
        { email: req.query.email },
        { phoneNumber: req.query.phoneNumber }]
    })
    if (user) {
      if (user.email == req.query.email.toLowerCase()) {
        throw "Email address already exists"
      }
      if (user.phoneNumber == req.query.phoneNumber) {
        throw "Phone Number already exists"
      }
    }
    res.http200({
      message: "New user",
    })
  }))
};
