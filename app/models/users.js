'use strict';

var mongoose = require('mongoose');
var mongoose_delete = require('mongoose-delete');
var isEmail = require('validator/lib/isEmail');

var UsersModel = function() {

  var usersSchema = mongoose.Schema({
    firstName: { type: String },
    lastName: { type: String },
    fullName: { type: String, default: '' },
    imageUrl: { type: String, default: "https://simustream-files.s3.amazonaws.com/User-Default.jpg" },
    country: {type: String},
    address: {type: String},
    city: {type: String},
    postalCode: { type: String},
    phoneNumber: { type: String, required: [true, 'Phone Number is required'], unique: [true, 'Phone Number already exists'] },
    email: { type: String, lowercase: true, unique: [true, 'Email address already exists'], validate: [isEmail, 'Please enter a valid email address'] },
    password: { type: String },
    role: { type: String },
    country:{type: String},
    paymentToken: { type: String },
    stripeCustomerId: { type: String },
    storePayment: { type: String,  default: ''},
    stripeCustomerId: { type: String },
    activatedReferrals:[
      {      
        code:{type:String},
        awardee:{type:mongoose.Schema.Types.ObjectId},
        date:{type:Date},
        reward:{type:Number}

      }
    ],
    apiLimits: {
      videoViewsLimitReached: { type: Boolean, default: false },
      transactionsLimitReached: { type: Boolean, default: false },
      maxVideosLimitReached:{type: Boolean, default: false}
    },
    rewardDays:{type:Number,default:0},
    isFreeUpgradeApplied:{type:Boolean,default:false},
    generatedReferrals:[{type:String, default: []}],
    invitedReferrals:[{type:String, default: []}],
    streams: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Streams', default: [] }],
    accounts: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Accounts', default: [] }],
    plan:{ type: mongoose.Schema.Types.ObjectId, ref: 'Plans' },
    isActive: { type: Boolean, default: false },
    isApiLimitReached: { type: Boolean, default: false },
    isCardExpired: { type: Boolean, default: false },
    videoViews: { type: Number, default: 0 },
    isCustom: { type: Boolean, default: false },
    totalSales: { type: Number, default: 0 },
    webHook:{type:String},
    createdAt: { type: Date, default: Date.now },
    updatedAt: { type: Date, default: Date.now },
	 endStream: {
		 type: { type: String },
		 source: { type: String},
		 url: { type: String },
		 mime: { type: String }
	 },
  }, {collection: 'Users'});

  usersSchema.statics.getUser = function(userId) {
    return this.findOne({_id: userId}).then(function(user) {
      return user;
    });
  };

  usersSchema.plugin(mongoose_delete);
  
  return mongoose.model('Users', usersSchema);
  
};

module.exports = new UsersModel();
