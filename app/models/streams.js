"use strict";

var mongoose = require("mongoose");
var mongoose_delete = require("mongoose-delete");
var cache = require("../controllers/api/v1/web/cache");
var apiLimit = require("./../controllers/api/v1/cron-jobs/api-limits");
var StreamsModel = function () {
  var streamsSchema = mongoose.Schema(
    {
      name: { type: String },
      user: { type: mongoose.Schema.Types.ObjectId, ref: "Users" },
      description: { type: String, default: "" },
      status: { type: String, default: "publish" },
      video: { type: mongoose.Schema.Types.ObjectId, ref: "Videos" },
      linkUrl: { type: String },
      customVideoUrl: { type: String },
      thumbnail: {
        type: String,
        default:
          "https://simustream-files.s3.amazonaws.com/default_product.jpg",
      },
      embededCode: { type: String },
      sales: { type: Number, default: 0 },
      views: { type: Number, default: 0 },
      storeId: { type: mongoose.Schema.Types.ObjectId, ref: "Accounts" },
      products: [
        {
          product: { type: mongoose.Schema.Types.ObjectId, ref: "Products" },
          leadsForm: { type: mongoose.Schema.Types.ObjectId, ref: "LeadsForm" },
          type: { type: String, enum: ["form", "product"] },
          timeIn: { type: String },
          timeOut: { type: String },
        },
      ],
      isActive: { type: Boolean, default: true },
      isCustom: { type: Boolean, default: false },
      type: { type: String, enum: ["leadStream", "storeStream"] },
      isArchive: { type: Boolean, default: false },
      publishedAt: { type: Date, default: Date.now },
      createdAt: { type: Date, default: Date.now },
      updatedAt: { type: Date, default: Date.now },
      endStream: [
        {
          type: { type: String },
          source: { type: String },
          url: { type: String },
          mime: { type: String },
        },
      ],
    },
    {
      collection: "Streams",
      toObject: { virtuals: true },
      toJSON: { virtuals: true },
      id: false,
    }
  );

  streamsSchema.plugin(mongoose_delete);

  streamsSchema.post("save", function (doc, next) {
    syncWithCache("update", doc._id, next);
    checkApiLimit(doc.user);
  });

  streamsSchema.post("findOneAndUpdate", function (doc, next) {
    syncWithCache("update", doc._id, next);
    checkApiLimit(doc.user);
  });

  return mongoose.model("Streams", streamsSchema);
};

function syncWithCache(operationType, id, next) {
  setTimeout(function () {
    if (operationType == "update") cache.syncStream(id);
    else if (operationType == "delete") cache.deleteStream(id);
    next();
  }, 10);
}
function checkApiLimit(userId) {
  apiLimit.checkSingleApiLimit(userId);
}

module.exports = new StreamsModel();
