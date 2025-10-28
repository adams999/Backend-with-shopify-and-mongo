// var mongoose = require('mongoose');
// const { MongoMemoryServer } = require('mongodb-memory-server');
const User = require('../models/users');
// const chai = require('chai');
// let chaiHttp = require('chai-http');
// let should = chai.should();
// let server = require('../../index');
// chai.use(chaiHttp);
// chai.use(require("chai-sorted"));
const {
    commonFunctions,
} = global;
const Products = require('../models/products');
const Accounts = require('../models/accounts');
let mongoServer;

describe('product', function () {
    // before(async function () {
    //     mongoServer = new MongoMemoryServer();
    //     mongoServer
    //         .getConnectionString()
    //         .then((mongoUri) => {
    //             return mongoose.connect(mongoUri, (err) => {
    //                 if (err) done(err);
    //             });
    //         })
    //         .then(async () => {
    //             await User.remove({})
    //             await Products.remove({})
    //         });
    // })

    // after(async function () {
    //     await mongoose.connection.close();
    //     await mongoose.disconnect();
    //     await mongoServer.stop();
    // })

    describe("product tests", function () {
        let token;
        let userId;
        let product;
        before(async function () {
            await User.deleteMany({})
            let body = {
                address: "",
                confirmPassword: "12345678",
                email: "testuser@yopmail.com",
                firstName: "Test",
                lastName: "User",
                password: commonFunctions.getHashedPassword("12345678"),
                phoneNumber: "9230743212",
                plan: "5d12251f5aed6e0e7a4a7e6a",
                selectedPlan: "Starter",
                shop: "undefined",
                stripePlanId: "plan_F47PfYgdtkZAiX"
            }
            let user = await User.create(body)
            user.should.not.be.undefined;
            user.should.be.a('object');
            user.should.have.a.property('_id');
            userId = user._id;
            token = commonFunctions.createToken({
                _id: user._id,
                email: user.email,
                password: user.password,
                model: 'Users'
            });
        })
        after(async function () {
            await User.remove({})
            await Products.remove({})
        })
        describe('/create-product', function () {
            it('should throw error if the product is not provided', function (done) {
                product = {};
                chai.request(server)
                    .post('/api/v1/web/products/create-product')
                    .set('Authorization', `Bearer ${token}`)
                    .send(product)
                    .end((err, res) => {
                        res.should.have.status(400)
                        res.body.should.have.a.property('status')
                        res.body.status.should.have.a.property('message').eql("Cannot read property '0' of undefined");
                        done()
                    })
            })
            it('should create product', function (done) {
                product = {
                    views: 3333,
                    sales: 2212,
                    title: 'Burj132 Khalifa',
                    productOriginalId: '153',
                    image: 'https://images-na.ssl-images-amazon.com/images/I/61AxT52dIWL._SY679_.jpg',
                    body: 'High tech design with advance gaming machine',
                    price: 45,
                    variants: [
                        {
                            images: [
                                {
                                    src: 'https://images-na.ssl-images-amazon.com/images/I/61AxT52dIWL._SY679_.jpg'
                                }
                            ],
                            id: '39072856',
                            product_id: '1',
                            title: 'Green',
                            price: '32',
                            sku: 'IPOD2008GREEN',
                            position: 3,
                            inventory_policy: 'continue',
                            compare_at_price: null,
                            fulfillment_service: 'manual',
                            inventory_management: 'shopify',
                            option1: 'Green',
                            option2: null,
                            option3: null,
                            created_at: '2019-03-26T09:46:28-04:00',
                            updated_at: '2019-03-26T09:46:28-04:00',
                            taxable: true,
                            barcode: '1234_green',
                            grams: 567,
                            image_id: null,
                            weight: 1.25,
                            weight_unit: 'lb',
                            inventory_item_id: 39072856,
                            inventory_quantity: 30,
                            old_inventory_quantity: 30,
                            requires_shipping: true,
                            admin_graphql_api_id: 'gid://shopify/ProductVariant/39072856',
                            presentment_prices: [
                                {
                                    price: {
                                        currency_code: 'USD',
                                        amount: '199.00'
                                    },
                                    compare_at_price: null
                                }
                            ]
                        }
                    ],
                    vendor: 'HP',
                    productType: 'Electronics',
                    handle: '',
                    tags: '',
                    options: '',
                    images: [],
                    accountId: '5d416d1b6a34ee0b185a5110',
                    product_id: "1"
                }
                chai.request(server)
                    .post('/api/v1/web/products/create-product')
                    .set('Authorization', `Bearer ${token}`)
                    .send(product)
                    .end((err, res) => {
                        res.should.have.status(200)
                        res.body.should.have.a.property('body')
                        res.body.should.have.be.a('object')
                        res.body.should.have.a.property('status')
                        res.body.body.should.have.a.property('product')
                        res.body.body.product.should.have.a.property('variants').eql(product.variants)
                        res.body.body.product.should.have.a.property('accountId').eql(product.accountId)
                        res.body.body.product.should.have.a.property('title').eql(product.title)
                        res.body.body.product.should.have.a.property('views').eql(product.views)
                        res.body.body.product.should.have.a.property('sales').eql(product.sales)
                        res.body.status.should.have.a.property('message').eql('Product created successFully')
                        done()
                    })
            })

        })
        describe('/:accountId', function () {
            before(async function () {
                product = {
                    views: 3333,
                    sales: 4000,
                    title: 'Glock',
                    productOriginalId: '153',
                    image: 'https://images-na.ssl-images-amazon.com/images/I/61AxT52dIWL._SY679_.jpg',
                    body: 'High tech design with advance gaming machine',
                    price: 45,
                    variants: [
                        {
                            images: [
                                {
                                    src: 'https://images-na.ssl-images-amazon.com/images/I/61AxT52dIWL._SY679_.jpg'
                                }
                            ],
                            id: '39072856',
                            product_id: '1',
                            title: 'Green',
                            price: parseInt('32'),
                            sku: 'IPOD2008GREEN',
                            position: 3,
                            inventory_policy: 'continue',
                            compare_at_price: null,
                            fulfillment_service: 'manual',
                            inventory_management: 'shopify',
                            option1: 'Green',
                            option2: null,
                            option3: null,
                            created_at: '2019-03-26T09:46:28-04:00',
                            updated_at: '2019-03-26T09:46:28-04:00',
                            taxable: true,
                            barcode: '1234_green',
                            grams: 567,
                            image_id: null,
                            weight: 1.25,
                            weight_unit: 'lb',
                            inventory_item_id: 39072856,
                            inventory_quantity: 30,
                            old_inventory_quantity: 30,
                            requires_shipping: true,
                            admin_graphql_api_id: 'gid://shopify/ProductVariant/39072856',
                            presentment_prices: [
                                {
                                    price: {
                                        currency_code: 'USD',
                                        amount: '199.00'
                                    },
                                    compare_at_price: null
                                }
                            ]
                        }
                    ],
                    vendor: 'HP',
                    productType: 'Electronics',
                    handle: '',
                    tags: '',
                    options: '',
                    images: [],
                    accountId: '5d416d1b6a34ee0b185a5110',
                    product_id:"1",
                    user: userId
                }
                await Products.create(product);
            })
            // after(async function () {
            //     await Products.remove({});
            // })
            it("should get products by accountId with pagination filters,sorted by created At", function (done) {
                chai.request(server)
                    .get('/api/v1/web/products/5d416d1b6a34ee0b185a5110?limit=2&offset=0')
                    .set('Authorization', `Bearer ${token}`)
                    .end((err, res) => {
                        res.should.have.status(200)
                        res.body.should.be.a('object')
                        res.body.should.have.a.property('body')
                        res.body.body.should.have.a.property('products')
                        res.body.should.have.a.property('status')
                        res.body.body.should.have.a.property('count').eql(2)
                        res.body.body.products.should.be.sortedBy('createdAt', { descending: true })
                        res.body.status.should.have.a.property('message').eql('success')
                        done()
                    })
            })
            it("should get all products by accountId without pagination filters,sorted by sales", function (done) {
                chai.request(server)
                    .get('/api/v1/web/products/5d416d1b6a34ee0b185a5110?sortBy=sales')
                    .set('Authorization', `Bearer ${token}`)
                    .end((err, res) => {
                        res.should.have.status(200)
                        res.body.should.be.a('object')
                        res.body.should.have.a.property('body')
                        res.body.body.should.have.a.property('products')
                        res.body.should.have.a.property('status')
                        res.body.body.products.should.be.sortedBy('views', { descending: true })
                        res.body.status.should.have.a.property('message').eql('success')
                        done()
                    })
            })
            it("should get all products by accountId without pagination filters,sorted by title", function (done) {
                chai.request(server)
                    .get('/api/v1/web/products/5d416d1b6a34ee0b185a5110?sortBy=title')
                    .set('Authorization', `Bearer ${token}`)
                    .end((err, res) => {
                        res.should.have.status(200)
                        res.body.should.be.a('object')
                        res.body.should.have.a.property('body')
                        res.body.body.should.have.a.property('products')
                        res.body.should.have.a.property('status')
                        res.body.body.products.should.be.sortedBy('title', { descending: true })
                        res.body.status.should.have.a.property('message').eql('success')
                        done()
                    })
            })
        })
        describe('/all-products/:accountId', function () {
            it("should get count of accountId products", function (done) {
                chai.request(server)
                    .get('/api/v1/web/products/all-products/5d416d1b6a34ee0b185a5110')
                    .set('Authorization', `Bearer ${token}`)
                    .end((err, res) => {
                        res.should.have.status(200)
                        res.body.should.be.a('object')
                        res.body.should.have.a.property('body')
                        res.body.should.have.a.property('status')
                        res.body.body.should.have.a.property('count')
                        res.body.body.should.not.have.a.property('products')
                        res.body.status.should.have.a.property('message').eql('success')
                        done();
                    })
            })
        })
        describe('/update-single-product/:domain', function () {
            let updProduct = {
                product: {
                    views: 3333,
                    sales: 4000,
                    title: 'Laptop',
                    productOriginalId: '153',
                    image: 'https://images-na.ssl-images-amazon.com/images/I/61AxT52dIWL._SY679_.jpg',
                    body: 'High tech performance with marvellous design and advance gaming machine',
                    price: 4500,
                    variants: [
                        {
                            images: [
                                {
                                    src: 'https://images-na.ssl-images-amazon.com/images/I/61AxT52dIWL._SY679_.jpg'
                                }
                            ],
                            id: '39072856',
                            product_id: '1',
                            title: 'Brown',
                            price: '4500',
                            sku: 'IPOD2008GREEN',
                            position: 3,
                            inventory_policy: 'continue',
                            compare_at_price: null,
                            fulfillment_service: 'manual',
                            inventory_management: 'shopify',
                            option1: 'Green',
                            option2: null,
                            option3: null,
                            created_at: '2019-03-26T09:46:28-04:00',
                            updated_at: '2019-03-26T09:46:28-04:00',
                            taxable: true,
                            barcode: '1234_green',
                            grams: 567,
                            image_id: null,
                            weight: 1.25,
                            weight_unit: 'lb',
                            inventory_item_id: 39072856,
                            inventory_quantity: 30,
                            old_inventory_quantity: 30,
                            requires_shipping: true,
                            admin_graphql_api_id: 'gid://shopify/ProductVariant/39072856',
                            presentment_prices: [
                                {
                                    price: {
                                        currency_code: 'USD',
                                        amount: '200.00'
                                    },
                                    compare_at_price: null
                                }
                            ]
                        }
                    ],
                    vendor: 'DELL',
                    productType: 'Electronics',
                    handle: '',
                    tags: 'Laptops',
                    options: '',
                    images: ['https://images-na.ssl-images-amazon.com/images/I/61AxT52dIWL._SY679_.jpgs'],
                    accountId: '5d416d1b6a34ee0b185a5110',
                    product_id: "1"
                }
            }
            before(async function () {
                let acc = {
                    title: "shopify",
                    accessToken: "asdasd",
                    accountType: "shopify",
                    domain: "simustream-store1.myshopify.com",
                    userId: userId,
                    formShopify: false
                }
                let acco = await Accounts.create(acc)
                console.log(acco)
            })
            after(async function () {
                await Accounts.remove({})
            })
            it("should throw error if domain param is missing", function (done) {
                chai.request(server)
                    .put('/api/v1/web/products/update-single-product')
                    .set('Authorization', `Bearer ${token}`)
                    .send(updProduct)
                    .end((err, res) => {
                        res.should.have.status(404)
                        // res.body.should.be.a('object')
                        // res.body.should.have.a.property('status')
                        // res.body.status.should.have.a.property('code').eql(400)
                        // res.body.status.should.have.a.property('message').eql('Domain name missing.')
                        done();
                    })
            })
            it("should throw error if domain does not exist", function (done) {
                chai.request(server)
                    .put('/api/v1/web/products/update-single-product/simustream-store2.myshopify.com')
                    .set('Authorization', `Bearer ${token}`)
                    .send(updProduct)
                    .end((err, res) => {
                        res.should.have.status(400)
                        res.body.should.be.a('object')
                        res.body.should.have.a.property('status')
                        res.body.status.should.have.a.property('code').eql(400)
                        res.body.status.should.have.a.property('message').eql('Account does not exist.')
                        done();
                    })
            })
            it("should update product if the domain does exist", function (done) {
                chai.request(server)
                    .put('/api/v1/web/products/update-single-product/simustream-store1.myshopify.com')
                    .set('Authorization', `Bearer ${token}`)
                    .send(updProduct)
                    .end((err, res) => {
                        res.should.have.status(200)
                        res.body.should.be.a('object')
                        res.body.should.have.a.property('status');
                        res.body.should.have.a.property('body');
                        res.body.body.should.have.a.property('product');
                        res.body.body.product.should.have.a.property('title').eql(updProduct.product.title)
                        res.body.body.product.should.have.a.property('price').eql(updProduct.product.price);
                        // res.body.body.product.should.have.a.property('body').eql(updProduct.product.body);
                        res.body.body.product.should.have.a.property('variants').eql(updProduct.product.variants);
                        res.body.body.product.should.have.a.property('images').eql(updProduct.product.images);
                        res.body.body.product.should.have.a.property('vendor').eql(updProduct.product.vendor);
                        res.body.body.product.should.have.a.property('tags').eql(updProduct.product.tags);
                        res.body.status.should.have.a.property('message').eql('success')
                        done()
                    })
            })
        })
    })
})