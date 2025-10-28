const {
  commonFunctions,
  db,
  validation
} = global;
const { reject } = require("bluebird");
const mailer = require("../../../../lib/mailer/emails");
var commonSettings = require('./../../../../../config/settings.json');
const redirectDashboardUrl = commonSettings.dashboard_url;
module.exports = {

  checkApiLimit: async () => {
    return new Promise(async (resolve, reject) => {
      try {
        console.log("++++All API LIMIT CHECK+++++");
        let users = await global.db.Users.find({
          deleted: false
        }).populate('plan');
        let resolveAllUsers = [];
        for (let index = 0, arrLength = users.length; index < arrLength; index++) {
          let element = users[index];
          let [orders, streams] = await Promise.all([getOrders(element._id), getStreams(element._id)]);

          let apiLimits = {
            videoViewsLimitReached: false,
            transactionsLimitReached: false,
            maxVideosLimitReached: false
          }

          if (element.plan && !element.isApiLimitReached) {
            if (element.plan.apiLimit.maxVideos <= streams.length) {
              apiLimits.maxVideosLimitReached = true
            }
            if (element.plan.apiLimit.transactions <= orders.length) {
              apiLimits.transactionsLimitReached = true
            }
            if (element.plan.apiLimit.videoViews <= element.videoViews) {
              apiLimits.videoViewsLimitReached = true
            }
            resolveAllUsers.push(updateUser(element._id, apiLimits))

            if (apiLimits.videoViewsLimitReached || apiLimits.transactionsLimitReached || apiLimits.maxVideosLimitReached) {
              // mailer.sendAPILimitEmail({
              //   name: element.firstName,
              //   email: element.email,
              //   planName: element.plan.title,
              //   views: element.plan.apiLimit.videoViews,
              //   usedViews: element.videoViews,
              //   transactions: element.plan.apiLimit.transactions,
              //   usedTransactions: element.totalSales,
              //   maxVideos: element.plan.apiLimit.maxVideos,
              //   usedmaxVideos: element.streams.length,
              //   actionUrl: redirectDashboardUrl + '/profile-settings',
              // })
            }
          }
        }
        let resolvedUsers = await Promise.all(resolveAllUsers);
        resolve({
          usersChecked: resolvedUsers,
          message: "Success!!"
        })
      } catch (error) {
        console.log("Error while updating Users API limits: ===>>>>", error);
        reject(error);
      }
    })
  },

  checkSingleApiLimit: async (userId) => {
    console.log("++++SINGLE API LIMIT CHECK+++++", userId);
    let user = await global.db.Users.findOne({
      _id: userId,
      deleted: false
    }).populate('plan');
    let [orders, streams] = await Promise.all([getOrders(user._id), getStreams(user._id)]);

    let apiLimits = {
      videoViewsLimitReached: false,
      transactionsLimitReached: false,
      maxVideosLimitReached: false
    }

    if (user.plan) {
      if (user.plan.apiLimit.maxVideos <= streams.length) {
        apiLimits.maxVideosLimitReached = true
      }
      if (user.plan.apiLimit.transactions <= orders.length) {
        apiLimits.transactionsLimitReached = true
      }
      if (user.plan.apiLimit.videoViews <= user.videoViews) {
        apiLimits.videoViewsLimitReached = true
      }
      await updateUser(user._id, apiLimits)
    }
  }
};

async function updateUser(userId, apiLimits) {
  return new Promise(async (resolve) => {
    let userUpdate = global.db.Users.updateOne({
      _id: userId
    }, {
      $set: {
        apiLimits: apiLimits
      }
    })

    resolve(userUpdate)
  })
}

async function getOrders(userId) {
  return new Promise(async (resolve) => {
    let orders = await global.db.Orders.find({
      user: userId,
      status: 'completed'
    });
    resolve(orders)
  })
}

async function getStreams(userId) {
  return new Promise(async (resolve) => {
    let streams = await global.db.Streams.find({
      user: userId,
      status: 'publish',
      deleted: false
    });
    resolve(streams)
  })
}
