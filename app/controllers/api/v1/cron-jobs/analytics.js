const {
  commonFunctions,
  db,
  validation
} = global;
var mongoose = require('mongoose');
var ObjectId = require('mongodb').ObjectId;
var request = require('request-promise');
var commonSettings = require('./../../../../../config/settings.json')
const _ = require('lodash');
var aws = require("aws-sdk");
var lambda = new aws.Lambda();
let startDate = "2019-05-5";
let endDate = getToday();
var payload = { params: { querystring: {} } };
payload.params.querystring = { "startDate": startDate, "endDate": endDate, queryType: "entityStats" };

var params = {
  FunctionName: 'cloud9-getDailySales-getDailySales-19HIYO9PXEMDL',
  Payload: JSON.stringify(payload, 3)
};
const axios = require('axios');

module.exports = function (router) {

  router.get('/update-views-and-sales', asyncMiddleware(async (req, res, next) => {
    console.log("++++All VIEWS AND SALES  UPDATE+++++");
    try {
      let entityStatsUrl = `${commonSettings.entity_stats_url}?startDate=${startDate}&endDate${endDate}&queryType=entityStats`;
      let stats = await axios.get(entityStatsUrl);

      // let analyticsData= lambda.invoke(params, function(err, data) {
      //   if (err) console.log(err, err.stack); // an error occurred
      //   else     console.log("RESSS",data);           // successful response
      // });

      // var response = await lambda.invoke(params).promise();
      // var parsedData = JSON.parse(response.Payload)
      // stats = JSON.parse(parsedData.body);

      stats = JSON.parse(stats.data.body);
      var streamers = {};

      _.forEach(stats.streams, function (obj) {

        if (!streamers[obj.streamerId]) {
          streamers[obj.streamerId] = { views: 0, sales: 0 };
          streamers[obj.streamerId].views += obj.views;
          streamers[obj.streamerId].sales += obj.sales;
        }
        else {
          streamers[obj.streamerId].views += obj.views;
          streamers[obj.streamerId].sales += obj.sales;
        }
      });

      var users = _.map(streamers, (v, id) => ({ id, ...v }))

      let productsBulk = db.Products.collection.initializeOrderedBulkOp();
      let streamsBulk = db.Streams.collection.initializeOrderedBulkOp();
      let usersBulk = db.Users.collection.initializeOrderedBulkOp();


      addBulkOperation(productsBulk, stats.products, "views", "sales");
      addBulkOperation(streamsBulk, stats.streams, "views", "sales");
      addBulkOperation(usersBulk, users, "videoViews", "totalSales");

      let [productsBulkResult, streamsBulkResult, usersBulkResult] = await Promise.all([
        productsBulk.execute(),
        streamsBulk.execute(),
        usersBulk.execute()
      ]);

      var finalStatus = { "products": productsBulkResult, "streams": streamsBulkResult, "users": usersBulkResult };

      res.http200({
        message: "success",
        data: finalStatus
      })
    }
    catch (e) {
      res.http400(e)
      //throw e;
    }
  }))


}

function getToday() {
  var today = new Date();
  var dd = String(today.getDate()).padStart(2, '0');
  var mm = String(today.getMonth() + 1).padStart(2, '0'); //January is 0!
  var yyyy = today.getFullYear();
  today = yyyy + "-" + mm + "-" + dd;
  return today;
}
function addBulkOperation(bulkObject, source, viewsKey, salesKey) {

  source.forEach(element => {
    if (ObjectId.isValid(element.id)) {
      var setObj = {};
      setObj[viewsKey] = element.views;
      setObj[salesKey] = element.sales;
      // console.log("SET OBJ:",setObj,element.id);
      bulkObject.find({ "_id": ObjectId(element.id) }).update({ $set: setObj });
    }
  });
}