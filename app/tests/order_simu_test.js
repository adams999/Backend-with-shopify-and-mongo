const User = require('../models/users');
const {
    commonFunctions,
} = global;
const Orders = require('../models/orders');

describe('Order', function () {
    describe('Order tests', function () {
        let token;
        let userId;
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
            await Orders.remove({})
        })
        describe('/create-order', function () {
            it("should throw error if the order is not provided", function (done) {
                chai.request(server)
                    .post('/api/v1/web/orders/create-order')
                    .set('Authorization', `Bearer ${token}`)
                    .send()
                    .end((err, res) => {
                        res.should.have.status(400)
                        res.body.should.have.a.property('status')
                        res.body.status.should.have.a.property('message').eql("Cannot read property 'length' of undefined");
                        done()
                    })
            })
            it("should create order", function (done) {
                let order = {
                    customerName: "Khan",
                    customerEmail: "khan@gmail.com",
                    amount: 43,
                    orderNumber: "#42332234234",
                    stream: "5d0a94ecafc8d42f386ee3ea",
                    user: userId,
                    totalProducts: 4,
                    status: "pending",
                    products: [{ "_id": "5d0a371c26fd4b219c27c564" }, { "_id": "5d0a371c26fd4b219c27c564" }, { "_id": "5d0a371c26fd4b219c27c564" }, { "_id": "5d0a371c26fd4b219c27c564" }],
                    checkout: []
                }
                chai.request(server)
                    .post('/api/v1/web/orders/create-order')
                    .set('Authorization', `Bearer ${token}`)
                    .send(order)
                    .end((err, res) => {
                        res.should.have.status(200)
                        res.body.should.have.a.property('status')
                        res.body.status.should.have.a.property('message').eql("Order created successFully");
                        res.body.should.have.a.property('body')
                        res.body.body.should.have.a.property('order')
                        res.body.body.order.should.be.a('object')
                        res.body.body.order.should.have.a.property('customerName').eql(order.customerName)
                        res.body.body.order.should.have.a.property('customerEmail').eql(order.customerEmail)
                        res.body.body.order.should.have.a.property('amount').eql(order.amount)
                        res.body.body.order.should.have.a.property('orderNumber').eql(order.orderNumber)
                        res.body.body.order.should.have.a.property('stream').eql(order.stream)
                        res.body.body.order.should.have.a.property('totalProducts').eql(order.totalProducts)
                        res.body.body.order.should.have.a.property('status').eql(order.status)
                        res.body.body.order.should.have.a.property('checkout').eql(order.checkout)
                        done()
                    })
            })
        })
        describe('/', function () {
            before(async function () {
                let order = {
                    customerName: "Saad",
                    customerEmail: "saad@gmail.com",
                    amount: 43,
                    orderNumber: "#42332234234",
                    stream: "5d0a94ecafc8d42f386ee3ea",
                    user: userId,
                    totalProducts: 4,
                    status: "pending",
                    products: [{ "_id": "5d0a371c26fd4b219c27c564" }, { "_id": "5d0a371c26fd4b219c27c564" }, { "_id": "5d0a371c26fd4b219c27c564" }, { "_id": "5d0a371c26fd4b219c27c564" }],
                    checkout: []
                }
                await Orders.create(order);
            })
            it("should get atmost 10 products,sorted by createdAt", function (done) {
                chai.request(server)
                    .get('/api/v1/web/orders/?offset=0&limit=10')
                    .set('Authorization', `Bearer ${token}`)
                    .end((err, res) => {
                        res.should.have.status(200)
                        res.body.should.have.a.property('status');
                        res.body.should.have.a.property('body');
                        res.body.body.should.have.a.property('orders');
                        res.body.body.orders.should.be.an('array');
                        res.body.status.should.have.a.property('message').eql('success');
                        res.body.body.orders.should.be.sortedBy('createdAt', { descending: true });
                        (res.body.body.orders.length).should.be.below(11)
                        done()
                    })
            })
            it("should get atmost 10 products matching search query param", function (done) {
                chai.request(server)
                    .get('/api/v1/web/orders/?offset=0&limit=10&search=Khan')
                    .set('Authorization', `Bearer ${token}`)
                    .end((err, res) => {
                        res.should.have.status(200)
                        res.body.should.have.a.property('status');
                        res.body.should.have.a.property('body');
                        res.body.body.should.have.a.property('orders');
                        res.body.body.orders.should.be.an('array');
                        res.body.body.orders[0].should.have.a.property('customerName').eql('Khan');
                        res.body.status.should.have.a.property('message').eql('success');
                        (res.body.body.orders.length).should.be.below(11)
                        done()
                    })
            })
            it("should get atmost 10 products sorted by customerName", function (done) {
                chai.request(server)
                    .get('/api/v1/web/orders/?offset=0&limit=10&sortby=customerName')
                    .set('Authorization', `Bearer ${token}`)
                    .end((err, res) => {
                        res.should.have.status(200)
                        res.body.should.have.a.property('status');
                        res.body.should.have.a.property('body');
                        res.body.body.should.have.a.property('orders');
                        res.body.body.orders.should.be.an('array');
                        res.body.status.should.have.a.property('message').eql('success');
                        res.body.body.orders.should.be.sortedBy('customerName', { descending: true });
                        (res.body.body.orders.length).should.be.below(11)
                        done()
                    })
            })
        })
        describe('/all-orders', function () {
            it('should get all the orders with their count', function (done) {
                chai.request(server)
                    .get('/api/v1/web/orders/all-orders')
                    .set('Authorization', `Bearer ${token}`)
                    .end((err, res) => {
                        res.should.have.status(200)
                        res.body.should.have.a.property('status')
                        res.body.should.have.a.property('body')
                        res.body.body.should.have.a.property('orders')
                        res.body.body.orders.should.be.an('array')
                        res.body.body.should.have.a.property('count').eql(res.body.body.orders.length)
                        res.body.status.should.have.a.property('message').eql('success')
                        done()
                    })
            })
        })

    })
})