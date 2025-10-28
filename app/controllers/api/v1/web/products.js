var Users = require('../../../../models/users.js');
const {
  commonFunctions,
  db,
  validation
} = global;
module.exports = function (router) {
  router.post('/create-product', asyncMiddleware(async (req, res, next) => {
    if (!req.body) {
      throw "Product is required."
    }
    req.body.price = parseInt(req.body.variants[0].price)
    req.body.user = req.user._id;
    let product = await db.Products.create(req.body);
    res.http200({
      product: product,
      message: "Product created successFully",
    });
  }))

  router.get('/:accountId', asyncMiddleware(async (req, res, next) => {
    let sortBy = {}
    if (req.query.sortBy) {
      sortBy[req.query.sortBy] = -1;

    } else {
      sortBy['createdAt'] = -1;
    }
    var condition = {}
    if (req.query) {
      if (req.query.search) {
        condition = {
          accountId: req.params.accountId,
          deleted: false,
          deletedFromStore: false,
          $or: [{
            title: {
              $regex: req.query.search,
              $options: 'i'
            },
          }]
        }
      } else {
        condition = {
          accountId: req.params.accountId,
          deleted: false,
          deletedFromStore: false
        }
      }
    }
    if (req.query.minPrice || req.query.maxPrice) {
      condition.price = {
        $gt: parseInt(req.query.minPrice),
        $lt: parseInt(req.query.maxPrice)
      }
      // if (req.query.minPrice && !req.query.maxPrice) {
      //   condition.price = {
      //     $gt: parseInt(req.query.minPrice)
      //   }
      // }
      // if (!req.query.minPrice && req.query.maxPrice) {
      //   condition.price = {
      //     $gt: 0,
      //     $lt: parseInt(req.query.maxPrice)
      //   }
      // }
      // if (req.query.minPrice && req.query.maxPrice) {
      //   condition.price = {
      //     $gt: parseInt(req.query.minPrice),
      //     $lt: parseInt(req.query.maxPrice)
      //   }
      // }
    }

    console.log("Condition with price", condition)
    console.log("Final Condition", condition)

    let products = await db.Products.find(condition).sort(sortBy).skip(parseInt(req.query.offset)).limit(parseInt(req.query.limit));
    res.http200({
      products: products,
      count: products.length
    });
  }))

  router.get('/all-products/:accountId', asyncMiddleware(async (req, res, next) => {
    console.log(req.params);
    var condition = {
      accountId: req.params.accountId,
      deleted: false,
      deletedFromStore: false,
    }

    let productsLength = await db.Products.find(condition).count();
    res.http200({
      count: productsLength
    });
  }))

  router.post('/create-products/:domain', asyncMiddleware(async (req, res, next) => {
    console.log("CreateProducts")

    if (!req.params.domain) {
      throw "Domain name missing."
    }
    if (!req.body.products) {
      throw "Products empty"
    }
    let accountCheck = {}
    if (!req.query.fromShopify) {
      accountCheck = {
        domain: req.params.domain,
        userId: req.user._id
      }
      console.log("From Simustream")

    } else {
      accountCheck = {
        domain: req.params.domain,
      }
    }
    console.log("aboyce=================>>> Accoutn")

    let account = await db.Accounts.findOne(accountCheck)

    if (!account) {
      throw "Account does not exist."
    }
    console.log("below =================>>> Accoutn", account)
    let productsArray = req.body.products
    productsArray.forEach(element => {
      element.accountId = account._id
      element.price = parseInt(element.variants[0].price)
    });

    let products = await db.Products.create(productsArray);

    res.http200({
      products: products
    });
  }))

  router.post('/create-single-product/:domain', asyncMiddleware(async (req, res, next) => {
    if (!req.params.domain) {
      throw "Domain name missing."
    }
    if (!req.body.product) {
      throw "Products empty"
    }
    let account = await db.Accounts.findOne({
      domain: req.params.domain
    })
    if (!account) {
      throw "Account does not exist."
    }

    req.body.product.accountId = account._id
    req.body.product.price = parseInt(req.body.product.variants[0].price)

    let productCheck = await db.Products.findOne({
      product_id: req.body.product.product_id,
      deleted: false
    })
    if (productCheck) {
      throw "Product already exits."
    }
    let product = await db.Products.create(req.body.product);

    res.http200({
      product: product
    });
  }))

  router.put('/update-single-product/:domain', asyncMiddleware(async (req, res, next) => {
    let product = req.body.product
    console.log("product received",req.body)
    if (!req.params.domain) {
      throw "Domain name missing."
    }
    if (!product) {
      throw "Products empty"
    }
    let account = await db.Accounts.findOne({
      domain: req.params.domain
    })
    if (!account) {
      throw "Account does not exist."
    }
    product.price = parseInt(product.variants[0].price)

    let updatedProduct = await db.Products.findOneAndUpdate({
      product_id: product.product_id
    }, product, {
      new: true
    });
    res.http200({
      product: updatedProduct
    });
  }))

  router.put('/update-multiple-products', async (req, res) => {
    req.body.forEach((product) => {
      db.Products.updateOne({
        _id: product._id
      }, {
        $set: product
      }).then((res) => {})
    })

    res.http200({
      message: "Products successfully Updated."
    });

  })

  router.put('/delete-from-store/:productOriginalId', async (req, res) => {

    if (req.body.deletedFromStore == true) {
      let updatedProduct = await db.Products.findOneAndUpdate({
        product_id: req.params.productOriginalId
      }, req.body, {
        new: true
      });
      // let updateStreams = await db.Streams.find({products: {$in : req.params.productOriginalId}})
      // if(updateStreams.length){
      //   updateStreams.forEach( async(x)=>{
      //     let updateStreams = await db.Streams.findByIdAndUpdate(x._id , { $pull: { products: updatedProduct._id } }, { upsert: true });
      //   })
      // }
    }
    res.http200({
      message: "Deleted product from store updated successfully."
    });

  })

  router.delete('/delete-product/:productId', async (req, res) => {
    const id = req.params.productId;
    console.log("ID:", id);
    let result = await db.Products.deleteOne({
        _id: id
      })
      .catch((err) => {
        return res.status(500).send({
          error: "There are no products to remove"
        });
      });
    res.http200({
      result: result,
      docId: id
    });
  });

  router.delete('/bulkDelete', async (req, res) => {
    let result = await db.Products.deleteMany({
      '_id': {
        $in: req.body
      }
    })
    res.http200({
      message: "Successfully Deleted."
    });
  })
}
