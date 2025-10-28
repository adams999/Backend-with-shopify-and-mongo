var Users = require('../../../../models/users.js');
const {
  commonFunctions,
  db,
  validation
} = global;
var commonSettings = require('./../../../../../config/settings.json');

module.exports = function (router) {
  router.post('/create-order', asyncMiddleware(async (req, res, next) => {
    if (!req.body) {
      throw "Order is required."
    }
    console.log("order", req.body)
    req.body.amount = parseFloat(req.body.amount).toFixed(2);
    req.body.totalProducts = req.body.products.length;
    let order = await db.Orders.create(req.body);
    res.http200({
      order: order,
      message: "Order created successFully",
    });
  }))

  router.get('/', asyncMiddleware(async (req, res, next) => {
    var condition = {
      user: req.user._id,
      deleted: false,
    }

    if (req.query.search) {

      condition = {
        user: req.user._id,
        deleted: false,
        $or: [{
          customerName: {
            $regex: req.query.search,
            $options: 'i'
          }
        }, {
          customerEmail: {
            $regex: req.query.search,
            $options: 'i'
          }
        }, {
          orderNumber: {
            $regex: req.query.search,
            $options: 'i'
          }
        }]
      }
    }

    var sortBy = {};
    if (req.query.sortBy) {
      sortBy[req.query.sortBy] = -1;

    } else {
      sortBy['createdAt'] = -1;
    }
    if (req.query.status && req.query.status != '') {
      condition.status = req.query.status
      condition.user = req.user._id
    }
    let orders = await db.Orders.find(condition).sort(sortBy).skip(parseInt(req.query.offset)).limit(parseInt(req.query.limit));
    res.http200({
      orders: orders
    });
  }))

  router.get('/all-orders', asyncMiddleware(async (req, res, next) => {
    // var condition = {
    //   user: req.user._id,
    //   deleted: false,
    // }

    // let orders = await db.Orders.find(condition);
    let orders = await db.Orders.aggregate([
      { $match: { user: req.user._id } },
      { $group: { _id: null, totalSales: { $sum: "$amount" }, count: { $sum: 1 } } }
    ])

    res.http200({
      ordersData: {
        totalSales: Number(orders.length ? orders[0].totalSales.toFixed(2) : 0),
        count: orders.length ? orders[0].count : 0
      }
    });
  }))

}
