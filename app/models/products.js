'use strict';

var mongoose = require('mongoose');
var mongoose_delete = require('mongoose-delete');
var cache = require('../controllers/api/v1/web/cache');


var ProductsModel = function() {

  var productsSchema = mongoose.Schema({
    title: { type: String },
    product_id: { type: String },
    accountId:{ type: mongoose.Schema.Types.ObjectId, ref: 'Accounts' },
    body_html: { type: String, default: '' },
    imageUrl: { type: String, default: "https://simustream-files.s3.amazonaws.com/default_product.jpg" },
    price: { type: Number },
    sales:{ type: Number, default: 0 },
    views:{ type: Number, default: 0 },
    vendor: { type: String },
    product_type: { type: String },
    handle: { type: String},
    tags: { type: String },
    variants: [],
    options: [],
    images: [],
    isActive: { type: Boolean, default: true },
    deletedFromStore: { type: Boolean, default: false },
    createdAt: { type: Date, default: Date.now },
    updatedAt: { type: Date, default: Date.now },
  }, {collection: 'Products',toObject: { virtuals: true }, toJSON: { virtuals: true }, id: false });




  productsSchema.plugin(mongoose_delete);
  productsSchema.post('findOneAndUpdate', function(doc,next) {syncWithCache("update",doc._id,next);});
  
  return mongoose.model('Products', productsSchema);
  
};

function syncWithCache(operationType,id,next)
{
  setTimeout(function() 
  {
    if(operationType=="update")
      cache.syncAffectedStreamsForProductId(id);
    next();
  }, 10);

}

module.exports = new ProductsModel();
