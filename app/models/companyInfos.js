'use strict';

var mongoose = require('mongoose');
var mongoose_delete = require('mongoose-delete');

var CompanyInfosModel = function() {

  var companyInfosSchema = mongoose.Schema({
    name: {type: String},
    type: {type: String},
    logo: { type: String, default: "https://simustream-files.s3.amazonaws.com/default_product.jpg" },
    user:{ type: mongoose.Schema.Types.ObjectId, ref: 'Users' },
    ein: {type: String},
    website: {type: String},
    phone: {type: String},
    country: {type: String},
    address: {type: String},
    city: {type: String},
    postalCode: { type: String},
    updatedAt: { type: Date, default: Date.now },
  }, {collection: 'CompanyInfos',toObject: { virtuals: true }, toJSON: { virtuals: true }, id: false });

  
  companyInfosSchema.plugin(mongoose_delete);
  
  return mongoose.model('CompanyInfos', companyInfosSchema);
  
};

module.exports = new CompanyInfosModel();
