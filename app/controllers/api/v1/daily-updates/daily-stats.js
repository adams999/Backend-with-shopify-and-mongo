var Users = require('../../../../models/users.js');
const {
  commonFunctions,
  db,
  validation
} = global;
var commonSettings = require('./../../../../../config/settings.json');
module.exports = function (router) {
  router.get('/get-total-stats', asyncMiddleware(async (req, res, next) => {
    let condition = {
      deleted: false,
    }
    let currentTime = new Date
    if (req.query.minDate) {
      currentTime = req.query.minDate
    }
    if (!req.query.maxDate) {
      throw "Enter upper limit date."
    }
    condition.createdAt = {
      $gt: req.query.maxDate,
      $lt: currentTime
    }
    let streamViews = 0
    let orderSales = 0
    let totalStreams = {}
    let totalOrders = {}

    if (req.query.type == "streams") {
      totalStreams = await db.Streams.find(condition)
      totalStreams.forEach(element => {
        streamViews += element.views
      });
      res.http200({
        totalStreams: totalStreams,
        totalStreamsCount: totalStreams.length,
        streamViews: streamViews
      });
    } else if (req.query.type == "sales") {
      totalOrders = await db.Orders.find(condition)
      totalOrders.forEach(element => {
        orderSales += element.amount
      });
      res.http200({
        totalOrders: totalOrders,
        totalOrdersCount: totalOrders.length,
        orderSales: orderSales
      });
    } else {
      throw "Please enter right type (streams or sales)."
    }
  }))
}
