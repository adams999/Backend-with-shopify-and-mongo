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
const Accounts = require('../models/accounts');
let mongoServer;

describe('account', function () {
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
    //             await Accounts.remove({})
    //         });
    // })

    // after(async function () {
    //     await mongoose.connection.close();
    //     await mongoose.disconnect();
    //     await mongoServer.stop();
    // })
    describe("account tests", function () {
        let token;
        // let accData;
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
            await Accounts.remove({})
        })
        describe("/create-account", function () {
            it("should create account if account is not from shopify", function (done) {
                let accData = {
                    title: "shopify",
                    accessToken: "asdasd",
                    accountType: "shopify",
                    userId: userId,
                    domain: "simustream-store1.myshopify.com"
                }
                chai.request(server)
                    .post('/api/v1/web/accounts/create-account?fromShopify=false')
                    .set('Authorization', `Bearer ${token}`)
                    .send(accData)
                    .end((err, res) => {
                        res.should.have.status(200)
                        res.body.should.have.a.property('status')
                        res.body.status.should.have.a.property('message').eql("success");
                        res.body.should.have.a.property('body')
                        res.body.body.should.have.a.property('account')
                        res.body.body.account.should.be.an('object')
                        res.body.body.account.should.have.a.property('title').eql(accData.title)
                        res.body.body.account.should.have.a.property('accessToken').eql(accData.accessToken)
                        // res.body.body.account.should.have.a.property('userId').eql(userId)
                        res.body.body.account.should.have.a.property('domain').eql(accData.domain)
                        done()
                    })
            })
            it("should create account if account is from shopify", function (done) {
                let accData2 = {
                    title: "shopify2",
                    accessToken: "anonym",
                    accountType: "shopify",
                    userId: userId,
                    domain: "simustream-store2.myshopify.com"
                }
                chai.request(server)
                    .post('/api/v1/web/accounts/create-account?fromShopify=true')
                    .set('Authorization', `Bearer ${token}`)
                    .send(accData2)
                    .end((err, res) => {
                        res.should.have.status(200)
                        res.body.should.have.a.property('status')
                        res.body.status.should.have.a.property('message').eql("success");
                        res.body.should.have.a.property('body')
                        res.body.body.should.have.a.property('account')
                        res.body.body.account.should.be.an('object')
                        res.body.body.account.should.have.a.property('title').eql(accData2.title)
                        res.body.body.account.should.have.a.property('accessToken').eql(accData2.accessToken)
                        // res.body.body.account.should.have.a.property('userId').eql(userId)
                        res.body.body.account.should.have.a.property('domain').eql(accData2.domain)
                        done()
                    })
            })
            it("should give error if account already exists", function (done) {
                let accData3 = {
                    title: "shopify2",
                    accessToken: "anonym",
                    accountType: "shopify",
                    userId: userId,
                    domain: "simustream-store2.myshopify.com"
                }
                chai.request(server)
                    .post('/api/v1/web/accounts/create-account?fromShopify=true')
                    .set('Authorization', `Bearer ${token}`)
                    .send(accData3)
                    .end((err, res) => {
                        res.should.have.status(400)
                        res.body.should.have.a.property('status')
                        res.body.status.should.have.a.property('message').eql("Account already existss");
                        done()
                    })
            })
        })
        describe("/user-accounts", function () {
            it("should get all accounts of logged in user", function (done) {
                chai.request(server)
                    .get('/api/v1/web/accounts/user-accounts')
                    .set('Authorization', `Bearer ${token}`)
                    .end((err, res) => {
                        res.should.have.status(200)
                        res.body.should.have.a.property('status')
                        res.body.should.have.a.property('body')
                        res.body.body.should.be.a('object')
                        res.body.body.should.have.a.property('accounts')
                        res.body.body.accounts.should.be.an('array')
                        res.body.status.should.have.a.property('message').eql("success")
                        done()
                    })
            })
        })
    })
})