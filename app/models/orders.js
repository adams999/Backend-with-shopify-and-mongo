'use strict';

var mongoose = require('mongoose');
var mongoose_delete = require('mongoose-delete');

var OrdersModel = function() {

  var ordersSchema = mongoose.Schema({
    customerName: { type: String },
    customerEmail:{type: String},
    amount:{type: Number},
    orderNumber:{type: String},
    stream:{ type: mongoose.Schema.Types.ObjectId, ref: 'Streams' },
    user:{ type: mongoose.Schema.Types.ObjectId, ref: 'Users' },
    products: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Products', default: [] }],
    totalProducts:{type: Number},
    checkout:[],
    status: { type: String , default:'completed'},
    createdAt: { type: Date, default: Date.now },
    updatedAt: { type: Date, default: Date.now },
  }, {collection: 'Orders',toObject: { virtuals: true }, toJSON: { virtuals: true }, id: false });

  
  ordersSchema.plugin(mongoose_delete);
  
  return mongoose.model('Orders', ordersSchema);
  
};

module.exports = new OrdersModel();
