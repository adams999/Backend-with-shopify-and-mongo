var Users = require('../../../../models/users.js');
const {
  commonFunctions,
  db,
  validation
} = global;
const axios = require('axios');

var cache = require("./cache");
var commonSettings = require('./../../../../../config/settings.json');

const prerenderToken = commonSettings.prerender_token
const streamBaseUrl = commonSettings.stream_base_url
const production = commonSettings.production


module.exports = function (router) {



  router.get('/syncAllStreamsToCache', asyncMiddleware(async (req, res, next) => {
    cache.syncAffectedStreamsForProductId();
    res.http200({
      "Message": "Sync Intiated"
    });
  }))

  router.post('/create-custom-stream', asyncMiddleware(async (req, res, next) => {
    console.log("Custom Stream Created ===> ", req.body)
    res.http200({
      "Message": "Custom Stream Created" + req.body
    });

  }))

  router.post('/create-stream', validation.bodyCheck, asyncMiddleware(async (req, res, next) => {

    if (req.user.apiLimits.videoViewsLimitReached || req.user.apiLimits.transactionsLimitReached || req.user.apiLimits.maxVideosLimitReached) {
      return res.http400('You plan limit has been reached!!')
    }

      //se agregan las diferentes aparaciones del producto en el stream
      let multiShowVideos = [];
      req.body.products.forEach((element) => {
        element.showVideoMulti.forEach((time) => {
          multiShowVideos.push({
            product: element.type === "product" ? element._id : null,
            leadsForm: element.type === "form" ? element._id : null,
            timeIn: `${time.timeInValue1}:${time.timeInValue2}`,
            timeOut: `${time.timeOutValue1}:${time.timeOutValue2}`,
            type: element.type,
          });
        });
      });
    
      req.body.products = multiShowVideos;
      
    req.body.user = req.user._id;
	 req.body.endStream = req.user.endStream

    let stream = await db.Streams.create(req.body);

    await db.Users.findByIdAndUpdate(req.user._id, {
      $addToSet: {
        streams: stream._id
      }
    }, {
      upsert: true
    })

    console.log("prerenderToken", prerenderToken)
    console.log("streamBaseUrl", streamBaseUrl)
    console.log("stream._id", stream._id)

    if (stream && production) {
      try {
        let prerender = await axios({
          method: 'post',
          url: 'https://api.prerender.io/recache',
          headers: { 'content-type': 'application/json' },
          data: {
            prerenderToken: prerenderToken,
            url: streamBaseUrl + stream._id
          }
        });
        console.log("Prerender: ", prerender)
      } catch (error) {
        console.log("Prerender Error:",error);
      }
    }

    res.http200({
      stream: stream
    });
  }))

  router.get('/', asyncMiddleware(async (req, res, next) => {
    let sortBy = {}
    if (req.query.sortBy) {
      sortBy[req.query.sortBy] = -1;

    } else {
      sortBy['createdAt'] = -1;
    }

    let conditions = {
      deleted: false,
      user: req.user._id,
      isArchive: req.query.isArchive
    };

    if (req.query) {
      if (req.query.status && req.query.status != '') {
        conditions.status = req.query.status;
        conditions.user = req.user._id;
      }
    }

    let streams = await db.Streams.find(conditions).populate('video').sort(sortBy).skip(parseInt(req.query.offset)).limit(parseInt(req.query.limit));
    res.http200({
      streams: streams,
      count: streams.length
    });
  }))


  router.get('/get-single-stream/:streamId', asyncMiddleware(async (req, res, next) => {
    let stream = await db.Streams.findOne({
      _id: req.params.streamId,
      deleted: false,
    }).populate('video').populate('user').populate('products.product').populate('products.leadsForm').populate('storeId').lean();

    stream.products.forEach(element => {
      if (element.type === 'form' && !element.leadsForm.isActive) {
        stream.products.splice(stream.products.indexOf(element), 1)
      }
    });
    stream.sreamSourceInformation = {
      accountName: `${stream.user.firstName} ${stream.user.lastName}`
    }
    if (stream.status != 'publish' || stream.user.isCardExpired) {
      throw "This stream cannot be viewed. Please contact Simustream at www.simustream.com for further details."
    }
    stream.user = stream.user._id;
    res.http200({
      stream: stream
    });
  }))

  router.delete('/delete-stream/:streamId', asyncMiddleware(async (req, res, next) => {
    let stream = await db.Streams.delete({
      _id: req.params.streamId
    })
    let deletedStream = await db.Streams.findOne({
      _id: req.params.streamId
    })
    let updateUser = await db.Users.findByIdAndUpdate(deletedStream.user, {
      $pull: {
        streams: req.params.streamId
      }
    }, {
      upsert: true
    })
    res.http200({
      message: "Stream deleted successfully"
    })
  }))

  router.put('/update-single-stream/:streamId', asyncMiddleware(async (req, res, next) => {
    if (!req.body) {
      throw "Stream is required."
    }
    let stream = req.body
    var message = "Stream updated successfully"
    if (stream.status == "publish") {
      stream.status = "unpublish";
      message = "Stream successfully unpublished";
    } else if (stream.status == "unpublish") {
      stream.status = "publish";
      message = "Stream successfully published";
      stream.publishedAt = Date.now();
    }
    if (stream.isArchive == true) {
      message = "Stream successfully unarchived";
      stream.isArchive = false
    } else if (stream.isArchive == false) {
      message = "Stream successfully archived";
      stream.isArchive = true;
    }

    let updateStream = await db.Streams.findByIdAndUpdate(req.params.streamId, stream, {
      new: true
    })

    if (!updateStream) {
      throw "Stream doesnot exist."
    }
    res.http200({
      stream: stream,
      message: message
    });
  }))

  router.put('/update-stream/:streamId', asyncMiddleware(async (req, res, next) => {
    console.log(req.body)
    if (!req.body) {
      throw "Stream is required."
    }
    let stream = req.body

    let multiShowVideos = [];
      req.body.products.forEach((element) => {
        element.showVideoMulti.forEach((time) => {
          multiShowVideos.push({
            product: element.type === "product" ? element._id : null,
            leadsForm: element.type === "form" ? element._id : null,
            timeIn: `${time.timeInValue1}:${time.timeInValue2}`,
            timeOut: `${time.timeOutValue1}:${time.timeOutValue2}`,
            type: element.type,
          });
        });
      });
    req.body.products = multiShowVideos;
    
    stream.user = req.user._id;
    stream.products = req.body.products

    let updateStream = await db.Streams.findByIdAndUpdate(req.params.streamId, stream, {
      new: true
    })

    if (!updateStream) {
      throw "Stream does not exist."
    }
    res.http200({
      stream: stream,
      message: "Stream updated successfully"
    });
  }))

  router.get('/all-streams', asyncMiddleware(async (req, res, next) => {
    // let totalSales = 0;
    // let totalViews = 0;
    // var condition = {
    //   user: req.user._id,
    //   deleted: false,
    //   isArchive: req.query.isArchive
    // }

    // let streams = await db.Streams.find(condition);
    // streams.forEach((stream)=>{
    //   totalSales += stream.sales
    //   totalViews += stream.views
    // })

    let streams = await db.Streams.aggregate([
      { $match: { user: req.user._id, deleted: false, isArchive: JSON.parse(req.query.isArchive) } },
      { $group: { _id: null, totalSales: { $sum: "$sales" }, totalViews: { $sum: "$views" }, count: { $sum: 1 } } }
    ])

    res.http200({
      count: streams.length ? streams[0].count : 0,
      totalSales: Number(streams.length ? streams[0].totalSales.toFixed(2) : 0),
      totalViews: Number(streams.length ? streams[0].totalViews.toFixed(2) : 0)
    });
  }))
};
