'use strict';

var mongoose = require('mongoose');
var mongoose_delete = require('mongoose-delete');

var CitiesModel = function() {

  var citiesSchema = mongoose.Schema({
    id: { type: String },
    name:{type: String},
    state_id:{type: String},
    createdAt: { type: Date, default: Date.now },
    updatedAt: { type: Date, default: Date.now },
  }, {collection: 'Cities',toObject: { virtuals: true }, toJSON: { virtuals: true }, id: false });

  
  citiesSchema.plugin(mongoose_delete);
  
  return mongoose.model('Cities', citiesSchema);
  
};

module.exports = new CitiesModel();
