"use strict";

var mongoose = require("mongoose");
var mongoose_delete = require("mongoose-delete");
var cache = require("../controllers/api/v1/web/cache");
var apiLimit = require("./../controllers/api/v1/cron-jobs/api-limits");
var StadisticsModel = function () {
  var stadisticsSchema = mongoose.Schema(
    {
      type: { type: String, required: true },
      stream: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Streams",
      },
      ip: { type: String },
      videoOriginalUrl: {
        type: String,
      },
      data: [
        {
          product: {
            productId: {
              type: mongoose.Schema.Types.ObjectId,
              ref: "Products",
            },
          },
        },
      ],
      time: { type: Number },
      createAt: { type: Date, default: Date.now, required: true },
      navegator: { type: String },
      sessionId: { type: String },
    },
    {
      collection: "StadisticsPlayer",
      toObject: { virtuals: true },
      toJSON: { virtuals: true },
      id: false,
    }
  );

  stadisticsSchema.plugin(mongoose_delete);

 /*  stadisticsSchema.post("save", function (doc, next) {
    syncWithCache("update", doc._id, next);
    //checkApiLimit(doc.user);
  });

  stadisticsSchema.post("findOneAndUpdate", function (doc, next) {
    syncWithCache("update", doc._id, next);
    //checkApiLimit(doc.user);
  }); */

  return mongoose.model("StadisticsPlayer", stadisticsSchema);
};

/* function syncWithCache(operationType, id, next) {
  setTimeout(function () {
    if (operationType == "update") cache.syncStream(id);
    else if (operationType == "delete") cache.deleteStream(id);
    next();
  }, 10);
}
function checkApiLimit(userId) {
  apiLimit.checkSingleApiLimit(userId);
}
 */
module.exports = new StadisticsModel();
