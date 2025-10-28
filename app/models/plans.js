'use strict';

var mongoose = require('mongoose');
var mongoose_delete = require('mongoose-delete');

var PlansModel = function () {

  var planSchema = mongoose.Schema({
    title: { type: String, required: [true, 'Plan title is required'] },
    subscriptionFee: { type: Number },
    transactionFee: { type: Number },
    regular: { type: Number },
    apiLimit: {
      videoViews: { type: Number },
      transactions: { type: Number },
      maxVideos:{type:Number}
    },
    stripePlanId: { type: String },
    createdAt: { type: Date, default: Date.now },
    updatedAt: { type: Date, default: Date.now },
  }, { collection: 'Plans', toObject: { virtuals: true }, toJSON: { virtuals: true }, id: false });


  planSchema.plugin(mongoose_delete);

  return mongoose.model('Plans', planSchema);

};

module.exports = new PlansModel();
