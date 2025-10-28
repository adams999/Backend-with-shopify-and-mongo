'use strict';

var mongoose = require('mongoose');
var mongoose_delete = require('mongoose-delete');

var AccountsModel = function() {

  var accountSchema = mongoose.Schema({
    title: { type: String, required: [true, 'Account title is required']},
    imageUrl: { type: String, default: "https://simustream-files.s3.amazonaws.com/default_product.jpg" },
    accessToken: { type: String , required: [true, 'Access token is required']},
    userId:{ type: mongoose.Schema.Types.ObjectId, ref: 'Users' },
    accountType: { type: String, required: [true, 'Account type is required'], default: '' },
    domain:{ type:String },
    recurringApplicationChargeId:{type:String, default: ''},
    contentId: { type: String },
    isActive: { type: Boolean, default: true },
    createdAt: { type: Date, default: Date.now },
    updatedAt: { type: Date, default: Date.now },
  }, {collection: 'Accounts',toObject: { virtuals: true }, toJSON: { virtuals: true }, id: false });

  
  accountSchema.plugin(mongoose_delete);
  
  return mongoose.model('Accounts', accountSchema);
  
};

module.exports = new AccountsModel();
