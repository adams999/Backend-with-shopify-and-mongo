var Users = require("../../../../models/users.js");
const { commonFunctions, db, validation } = global;
var commonSettings = require("./../../../../../config/settings.json");
var SplitFactory = require('@splitsoftware/splitio').SplitFactory;

/**
 * javascript comment
 * @Author: andersson arellano
 * @Date: 2021-08-07 23:37:18
 * @Desc: add initialization split
 */
 var factory = SplitFactory({
  core: {
    authorizationKey: 'llp6bdoaesk04picuo80lhea1vdpmc8osteu',
  }
});

var client = factory.client();

module.exports = function (router) {
  router.post(
    "/create-account",
    asyncMiddleware(async (req, res, next) => {
      let user = {};
      let accountBody = {};
      let fromShopify = "";
      fromShopify = req.query.fromShopify;
      if (fromShopify == "true") {
        console.log("From shopify======>>>>>!!");

        accountBody = {
          accountType: req.body.accountType,
          domain: req.body.domain,
        };
        //delete req.body.userId;
      } else {
        console.log("From Simustream1!!", req.body.userId);
        user = await db.Users.findOne({
          _id: req.body.userId,
          deleted: false,
        });
        if (!user) {
          throw "User does not exist.";
        }

        accountBody = {
          // userId: user._id,
          accountType: req.body.accountType,
          domain: req.body.domain,
        };
      }

      let accountCheck = await db.Accounts.findOne(accountBody);

      if (accountCheck && accountCheck.accountType == "shopify") {
        throw "Account already exists.";
      }

      if (req.body.accountType == "shopify") {
        accountBody.imageUrl =
          "https://simustream-files.s3.amazonaws.com/youtube-icon.png";
      }
      if (req.body.accountType == "youtube") {
        accountBody.imageUrl =
          "https://simustream-files.s3.amazonaws.com/shopify-icon.png";
      }

      let account = await db.Accounts.create(req.body);
      res.http200({
        account: account,
      });
    })
  );

  router.get(
    "/check-account-status/:accountType",
    asyncMiddleware(async (req, res, next) => {

      /**
       * javascript comment
       * @Author: andersson arellano
       * @Date: 2021-08-07 23:42:12
       * @Desc:  implement feature flag of chennel-youtube
       */
      var treatment = client.getTreatment(
        'user_id', // unique identifier for your user
        'channel-youtube');

      if(treatment === 'on'){
        let account = await db.Accounts.find({
          userId: req.user._id,
          accountType: req.params.accountType,
          deleted: false,
        });
        if (!account) {
          throw "No account connected.";
        }
        // filter accounts con accesToken
        console.log("account",account);
        let accountAct = account.filter((account)=>account.accessToken);
        console.log(accountAct);
        if (accountAct.length > 0) {
          res.http200({
            account: account,
            loggedIn: true,
          });
        } else {
          res.http200({
            loggedIn: false,
            message: "Account not connected. Please connect account to continue.",
          });
        }
      } else if (treatment === 'off'){
        let account = await db.Accounts.findOne({
          userId: req.user._id,
          accountType: req.params.accountType,
          deleted: false,
        });
        if (!account) {
          throw "No account connected.";
        }
        if (account.accessToken) {
          res.http200({
            account: account,
            loggedIn: true,
          });
        } else {
          res.http200({
            loggedIn: false,
            message: "Account not connected. Please connect account to continue.",
          });
        }
      }else {
        let account = await db.Accounts.findOne({
          userId: req.user._id,
          accountType: req.params.accountType,
          deleted: false,
        });
        if (!account) {
          throw "No account connected.";
        }
        if (account.accessToken) {
          res.http200({
            account: account,
            loggedIn: true,
          });
        } else {
          res.http200({
            loggedIn: false,
            message: "Account not connected. Please connect account to continue.",
          });
        }
      }
    })
  );

  router.get(
    "/account-by-domain/:domain",
    asyncMiddleware(async (req, res, next) => {
      if (!req.body) {
        throw "No domain sent.";
      }
      let account = await db.Accounts.findOne({
        domain: req.params.domain,
        deleted: false,
      });
      if (!account) {
        throw "Account does not exist.";
      }
      res.http200({
        account: account,
      });
    })
  );

  router.get(
    "/store-check",
    asyncMiddleware(async (req, res, next) => {
      let account = await db.Accounts.findOne({
        domain: req.params.domain,
        deleted: false,
      });
      if (account) {
        throw "Store already in use by another user.";
      }
      res.http200({
        account: account,
      });
    })
  );

  router.get(
    "/check-shop-connection",
    asyncMiddleware(async (req, res, next) => {
      let isShopConnected = false;
      let account = await db.Accounts.findOne({
        domain: req.query.shop,
        deleted: false,
      });
      if (account && account.userId) {
        isShopConnected = true;
      }
      res.http200({
        account: account,
        isShopConnected: isShopConnected,
      });
    })
  );

  router.put(
    "/disconnect-shop",
    asyncMiddleware(async (req, res, next) => {
      let shop = req.body.shop;
      let isShopConnected = false;
      let updateAccount;
      let accountCheck = await db.Accounts.findOne({
        domain: shop,
        deleted: false,
      });
      if (accountCheck && accountCheck.userId) {
        updateAccount = await db.Accounts.findByIdAndUpdate(accountCheck._id, {
          $unset: {
            userId: 1,
          },
        });
      }
      res.http200({
        account: updateAccount,
        isShopConnected: isShopConnected,
      });
    })
  );

  router.get(
    "/create-shop-connection",
    asyncMiddleware(async (req, res, next) => {
      let shop = req.query.shop;
      if (shop) {
        accountBody = {
          domain: shop,
          deleted: false,
        };
        accountCheck = await db.Accounts.findOne(accountBody);
        if (accountCheck) {
          var updateAccount = await db.Accounts.findByIdAndUpdate(
            accountCheck._id,
            {
              userId: req.user._id,
            }
          );
          console.log("Account Updated", updateAccount);
        }
      }
      res.http200({
        account: updateAccount,
      });
    })
  );

  router.get(
    "/shop-access-token/:shop",
    asyncMiddleware(async (req, res, next) => {
      let shop = req.params.shop;
      let account;
      if (shop) {
        accountBody = {
          domain: shop,
          deleted: false,
        };
        account = await db.Accounts.findOne(accountBody);
        console.log("Account Updated", updateAccount);
      }
      res.http200({
        account: updateAccount,
      });
    })
  );

  router.get(
    "/user-accounts",
    asyncMiddleware(async (req, res, next) => {
      accountBody = {
        userId: req.user._id,
        deleted: false,
      };

      let accounts = await db.Accounts.find(accountBody);

      res.http200({
        accounts: accounts,
      });
    })
  );

  /**
   * javascript comment
   * @Author: Publio Quintero
   * @Date: 2021-06-14 10:50:19
   * @Desc: Added to delete accounts and products
   */
  router.get(
    "/restart-account/:user_id/:account_type",
    asyncMiddleware(async (req, res, next) => {
      let account = await db.Accounts.findOne({
        userId: req.params.user_id,
        accountType: req.params.account_type,
        deleted: false,
      });

      //let products = await db.Products.find({
      //	accountId: account._id
      // });
      if (req.params.account_type === "shopify") {
        let result = await db.Products.deleteMany({
          accountId: account._id,
        });
      }

      let delaccount = await db.Accounts.deleteOne({
        _id: account._id,
      });

      res.http200("Completed");
    })
  );

  /**
   * javascript comment
   * @Author: andersson arellano
   * @Date: 2021-08-09 22:03:32
   * @Desc:  route to change account status
   */

  router.get("/change-state/:id_account", asyncMiddleware(async (req, res, next)=>{
    let account = await db.Accounts.findOne({
      _id: req.params.id_account,
      deleted: false,
    });
    console.log('account', account);
    if(account._id){
      await db.Accounts.updateOne({ _id: account._id }, { isActive: !account.isActive });
      res.http200("Completed");
    }else{
      res.http400("Failed");
    }
  }));

  /**
   * javascript comment
   * @Author: andersson arellano
   * @Date: 2021-08-10 01:22:43
   * @Desc: route to update account
   */

  router.put("/update-account",asyncMiddleware(async (req, res, next)=>{
    console.log(req.body);
    let account = req.body.account;
    if(account._id){
      await db.Accounts.updateOne({_id: account._id},{
        domain: account.domain,
        title: account.title,
        accessToken: account.accessToken
      });
      res.http200("Completed");
    }else{
      res.http400("Failed");
    }
  }));

};
