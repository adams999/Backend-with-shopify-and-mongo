'use strict';

var mongoose = require('mongoose');
var mongoose_delete = require('mongoose-delete');

var VideosModel = function() {

  var videosSchema = mongoose.Schema({
    title: { type: String },
    videoUrl:{type: String},
    videoOriginalId: { type: String },
    accountId:{ type: mongoose.Schema.Types.ObjectId, ref: 'Accounts' },
    thumbnail: { type: String, default: "https://simustream-files.s3.amazonaws.com/default_product.jpg" },
    contentDetails: { type: String },
    videoViews: { type: String },
    channelId: { type: String },
    publishedAt: { type: Date, default: Date.now },
    isActive: { type: Boolean, default: true },
    createdAt: { type: Date, default: Date.now },
    updatedAt: { type: Date, default: Date.now },
  }, {collection: 'Videos',toObject: { virtuals: true }, toJSON: { virtuals: true }, id: false });

  
  videosSchema.plugin(mongoose_delete);
  
  return mongoose.model('Videos', videosSchema);
  
};

module.exports = new VideosModel();
