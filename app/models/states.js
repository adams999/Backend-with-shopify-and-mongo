'use strict';

var mongoose = require('mongoose');
var mongoose_delete = require('mongoose-delete');

var StatesModel = function() {

  var statesSchema = mongoose.Schema({
    id: { type: String },
    name:{type: String},
    country_id:{type: String},
    createdAt: { type: Date, default: Date.now },
    updatedAt: { type: Date, default: Date.now },
  }, {collection: 'States',toObject: { virtuals: true }, toJSON: { virtuals: true }, id: false });

  
  statesSchema.plugin(mongoose_delete);
  
  return mongoose.model('States', statesSchema);
  
};

module.exports = new StatesModel();
