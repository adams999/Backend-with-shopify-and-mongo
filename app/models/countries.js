'use strict';

var mongoose = require('mongoose');
var mongoose_delete = require('mongoose-delete');

var CountriesModel = function() {

  var countriesSchema = mongoose.Schema({
    id: { type: String },
    sortname:{type: String},
    name:{type: String},
    phoneCode:{type: Number},
    createdAt: { type: Date, default: Date.now },
    updatedAt: { type: Date, default: Date.now },
  }, {collection: 'Countries',toObject: { virtuals: true }, toJSON: { virtuals: true }, id: false });

  
  countriesSchema.plugin(mongoose_delete);
  
  return mongoose.model('Countries', countriesSchema);
  
};

module.exports = new CountriesModel();
