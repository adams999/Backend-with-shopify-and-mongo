var request = require("request-promise");
var app = require("express")();
var mailer = require("./app/lib/mailer/emails");
var cron = require("node-cron");
var commonSettings = require("./config/settings.json");
var basePath = commonSettings.base_path + "/api/v1/cron-jobs";
var apiLimit = require('./app/controllers/api/v1/cron-jobs/api-limits');

module.exports = function () {
  console.log(">>>>>>>>>>>CRONS ARE RUNNING");
  //Every 4 minutes
  var apiLimitsTask = cron.schedule("*/4 * * * *", async () => {
    try {
      let apiLimitResponse = await apiLimit.checkApiLimit();
      console.log(apiLimitResponse);
    } catch (error) {
      console.log("Error", error);
    }
  });

  //Every 10 minutes
  var updateSalesAndViewsTask = cron.schedule("*/10 * * * *", async () => {
    let analyticsUpdate = await request.get({
      method: "GET",
      uri: basePath + "/analytics/update-views-and-sales"
    });
  });

  //Every midnight (12 AM)
  var checkRewardsTask = cron.schedule("0 0 0 * * *", async () => {
    let rewardsUpdate = await request.get({
      method: "GET",
      uri: basePath + "/rewards/rewards/update-rewards"
    });

  });

  apiLimitsTask.start();
  updateSalesAndViewsTask.start();
  checkRewardsTask.start();
  console.log(">>>>CRONS STARTED");
};
