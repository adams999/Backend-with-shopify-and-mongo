// var mongoose = require('mongoose');
var stripeConnector = require('./stripeConnector');
// const { MongoMemoryServer } = require('mongodb-memory-server');
const User = require('../models/users');
// const chai = require('chai');
// let chaiHttp = require('chai-http');
// let should = chai.should();
// let server = require('../../index');
// chai.use(chaiHttp);
// let mongoServer;
const {
    commonFunctions,
} = global;
// var commonSettings = require('../../config/settings.json');
// const stripe = require('stripe')('test');
// const sinon = require('sinon');
// console.log('token stripe',stripe.tokens)


describe("User", function () {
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
    //         });
    // })

    // after(async function () {
    //     await mongoose.connection.close();
    //     await mongoose.disconnect();
    //     await mongoServer.stop();
    // })
    describe("/Sign-up", function () {
        let sandbox;
        // beforeEach(function () {
            // sandbox = sinon.sandbox.create();
            // sinon.stub(stripe.customers,'create').yields([null, {id: 'xyz789'}])
            // sinon.stub(stripe.subscriptions, 'create').yields(
            //    [null,{}]
            // )
        // })
        // afterEach(function () {
        // })
        afterEach(async function () {
            await User.remove({})
            // sinon.restore();
            // sandbox.restore()
        })
        it("has a module", function () {
            (User).should.not.be.undefined
        })
        it("should sign-up without referral code", function (done) {
            let user = {
                address: "",
                confirmPassword: "12345678",
                email: "testuser@yopmail.com",
                firstName: "Test",
                lastName: "User",
                password: "12345678",
                phoneNumber: "9230743212",
                plan: "5d12251f5aed6e0e7a4a7e6a",
                selectedPlan: "Starter",
                shop: "undefined",
                stripePlanId: "plan_F47PfYgdtkZAiX",
            }
            chai.request(server)
                .post('/api/v1/web/users/sign-up')
                .send(user)
                .end((err, res) => {
                    res.should.have.status(200);
                    res.body.should.be.a('object');
                    res.body.body.should.have.a.property('user')
                    res.body.body.should.have.a.property('token')
                    res.body.status.should.have.property('message').eql("Account created successFully");
                    done()
                })
        })
        it("should sign-up when selected plan is not starter", function (done) {
            let user = {
                email: "saad@yopmail.com",
                password: "12345678",
                firstName: "Saad",
                lastName: "Salman",
                phoneNumber: "9231212213",
                address: "",
                plan: "5d12251f5aed6e0e7a4a7e6b",
                selectedPlan: "Pro",
                shop: "undefined",
                stripePlanId: "plan_F17nTwlQy1ia0v",
                confirmPassword: "12345678",
            }
        //     var stripeClient = sinon.stub(stripe);

        //     sandbox.stub(stripeClient.tokens.__proto__, 'create').callsFake(function (token, cb) {
        //         cb(null, {
        //             "id": "tok_1F951f2eZvKYlo2CHBSD6r9f",
        //             "object": "token",
        //             "card": {
        //                 "id": "card_1F951f2eZvKYlo2C0jkm60FH",
        //                 "object": "card",
        //                 "address_city": null,
        //                 "address_country": null,
        //                 "address_line1": null,
        //                 "address_line1_check": null,
        //                 "address_line2": null,
        //                 "address_state": null,
        //                 "address_zip": null,
        //                 "address_zip_check": null,
        //                 "brand": "Visa",
        //                 "country": "US",
        //                 "cvc_check": null,
        //                 "dynamic_last4": null,
        //                 "exp_month": 8,
        //                 "exp_year": 2020,
        //                 "fingerprint": "Xt5EWLLDS7FJjR1c",
        //                 "funding": "credit",
        //                 "last4": "4242",
        //                 "metadata": {},
        //                 "name": null,
        //                 "tokenization_method": null
        //             },
        //             "client_ip": null,
        //             "created": 1566198695,
        //             "livemode": false,
        //             "type": "card",
        //             "used": false
        //         });
        // });
        stripeConnector.createToken({
            card: {
                number: '4242424242424242',
                exp_month: 12,
                address_zip: 12345,
                name: `${user.firstName} ${user.lastName}`,
                exp_year: 2020,
                cvc: '123'
            }
        }, function (err, customer) {
            user.cardToken = customer
            console.log("user passing", user, err)
            chai.request(server)
                .post('/api/v1/web/users/sign-up')
                .send(user)
                .end((err, res) => {
                    console.log(res.status)
                    res.should.have.status(200);
                    res.body.should.be.a('object');
                    res.body.body.should.have.a.property('user')
                    res.body.body.should.have.a.property('token')
                    res.body.body.user.should.have.a.property('paymentToken')
                    res.body.body.user.should.have.a.property('stripeCustomerId')
                    res.body.status.should.have.property('message').eql("Account created successFully");
                    done()
                });
        });
    })
    it("should sign-up when there is shop", function (done) {
        let user = {
            address: "",
            confirmPassword: "12345678",
            email: "testuser@yopmail.com",
            firstName: "Test",
            lastName: "User",
            password: "12345678",
            phoneNumber: "9230743212",
            plan: "5d12251f5aed6e0e7a4a7e6a",
            selectedPlan: "Starter",
            shop: "junaid_shopify.simustream",
            stripePlanId: "plan_F47PfYgdtkZAiX",
        }
        chai.request(server)
            .post('/api/v1/web/users/sign-up')
            .send(user)
            .end((err, res) => {
                res.should.have.status(200);
                res.body.should.be.a('object');
                res.body.body.should.have.a.property('user')
                res.body.body.should.have.a.property('token')
                res.body.status.should.have.property('message').eql("Account created successFully");
                done()
            })
    })
    it("should sign-up when shop is undefined", function (done) {
        let user = {
            address: "",
            confirmPassword: "12345678",
            email: "testuser@yopmail.com",
            firstName: "Test",
            lastName: "User",
            password: "12345678",
            phoneNumber: "9230743212",
            plan: "5d12251f5aed6e0e7a4a7e6a",
            selectedPlan: "Starter",
            shop: "undefined",
            stripePlanId: "plan_F47PfYgdtkZAiX",
        }
        chai.request(server)
            .post('/api/v1/web/users/sign-up')
            .send(user)
            .end((err, res) => {
                res.should.have.status(200);
                res.body.should.be.a('object');
                res.body.body.should.have.a.property('user')
                res.body.body.should.have.a.property('token')
                res.body.status.should.have.property('message').eql("Account created successFully");
                done()
            })
    })
})
describe("/sign-up fails", function () {
    before(async function () {
        let body = {
            address: "",
            confirmPassword: "12345678",
            email: "testuser@yopmail.com",
            firstName: "Test",
            lastName: "User",
            password: commonFunctions.getHashedPassword("12345678"),
            phoneNumber: "9230753243",
            plan: "5d12251f5aed6e0e7a4a7e6a",
            selectedPlan: "Starter",
            shop: "undefined",
            stripePlanId: "plan_F47PfYgdtkZAiX"
        }
        let user = await User.create(body)
        user.should.not.be.undefined;
        user.should.be.a('object');
        user.should.have.a.property('_id');
        // userId = user._id;
        // token = commonFunctions.createToken({
        //     _id: user._id,
        //     email: user.email,
        //     password: user.password,
        //     model: 'Users'
        // });
    })
    after(async function () {
        await User.remove({})
    })
    it("it should not signup when email already exists", function (done) {
        let user = {
            address: "",
            confirmPassword: "12345678",
            email: "testuser@yopmail.com",
            firstName: "Test",
            lastName: "User",
            password: "12345678",
            phoneNumber: "9230753243",
            plan: "5d12251f5aed6e0e7a4a7e6a",
            selectedPlan: "Starter",
            shop: "undefined",
            stripePlanId: "plan_F47PfYgdtkZAiX",
        }
        chai.request(server)
            .post('/api/v1/web/users/sign-up')
            .send(user)
            .end((err, res) => {
                res.should.have.status(400);
                res.body.should.be.a('object');
                res.body.status.should.have.property('message').eql(`Email address already exists`);
                done()
            })
    })
    it("it should not signup when phone already exists", function (done) {
        let user = {
            address: "",
            confirmPassword: "12345678",
            email: "testuser2@yopmail.com",
            firstName: "Test",
            lastName: "User",
            password: "12345678",
            phoneNumber: "9230753243",
            plan: "5d12251f5aed6e0e7a4a7e6a",
            selectedPlan: "Starter",
            shop: "undefined",
            stripePlanId: "plan_F47PfYgdtkZAiX",
        }
        chai.request(server)
            .post('/api/v1/web/users/sign-up')
            .send(user)
            .end((err, res) => {
                res.should.have.status(400);
                res.body.should.be.a('object');
                res.body.status.should.have.property('message').eql(`Phone Number already exists`);
                done()
            })
    })
})

describe("/Sign-in", function () {
    before(function (done) {
        let user = {
            address: "",
            confirmPassword: "12345678",
            email: "testuser@yopmail.com",
            firstName: "Test",
            lastName: "User",
            password: "12345678",
            phoneNumber: "9230743212",
            plan: "5d12251f5aed6e0e7a4a7e6a",
            selectedPlan: "Starter",
            shop: "undefined",
            stripePlanId: "plan_F47PfYgdtkZAiX",
        }
        chai.request(server)
            .post('/api/v1/web/users/sign-up')
            .send(user)
            .end((err, res) => {
                res.should.have.status(200);
                res.body.should.be.a('object');
                res.body.body.should.have.a.property('user')
                res.body.body.should.have.a.property('token')
                res.body.status.should.have.property('message').eql("Account created successFully");
                done()
            })
    })
    after(async function () {
        await User.remove({})
    })
    // after(async)
    it("should not sign in if the password is invalid", function (done) {
        let user = {
            email: "testuser250@yopmail.com",
            password: "12345678"
        }
        chai.request(server)
            .post('/api/v1/web/users/sign-in')
            .send(user)
            .end((err, res) => {
                res.should.have.status(400);
                res.body.should.be.a('object');
                res.body.status.should.have.property('message').eql("Invalid Credentials");
                done();
            })
    })
    it("should not sign in if email is invalid", function (done) {
        let user = {
            email: "testuser@yopmail.com",
            password: "123456789"
        }
        chai.request(server)
            .post('/api/v1/web/users/sign-in')
            .send(user)
            .end((err, res) => {
                res.should.have.status(400);
                res.body.should.be.a('object');
                res.body.status.should.have.property('message').eql("Invalid Credentials");
                done();
            })
    })
    it("should sign in if user shop is not valid", function (done) {
        let user = {
            email: "testuser@yopmail.com",
            password: "12345678",
            shop: "junaid_shopify_simustream"
        }
        chai.request(server)
            .post('/api/v1/web/users/sign-in')
            .send(user)
            .end((err, res) => {
                res.should.have.status(200);
                res.body.should.be.a('object');
                res.body.body.should.have.a.property('token');
                res.body.status.should.have.property('message').eql("Login SuccessFully");
                done();
            })
    })
    it("should sign in if email and password are valid", function (done) {
        let user = {
            email: "testuser@yopmail.com",
            password: "12345678"
        }
        chai.request(server)
            .post('/api/v1/web/users/sign-in')
            .send(user)
            .end((err, res) => {
                res.should.have.status(200);
                res.body.should.be.a('object');
                res.body.body.should.have.a.property('token');
                res.body.status.should.have.property('message').eql("Login SuccessFully");
                done();
            })
    })

})

describe("user crud", function () {
    let token;
    let userId;
    before(function (done) {
        let user = {
            address: "",
            confirmPassword: "12345678",
            email: "testuser@yopmail.com",
            firstName: "Test",
            lastName: "User",
            password: "12345678",
            phoneNumber: "9230743212",
            plan: "5d12251f5aed6e0e7a4a7e6a",
            selectedPlan: "Starter",
            shop: "undefined",
            stripePlanId: "plan_F47PfYgdtkZAiX",
        }
        chai.request(server)
            .post('/api/v1/web/users/sign-up')
            .send(user)
            .end((err, res) => {
                res.should.have.status(200);
                res.body.should.be.a('object');
                res.body.body.should.have.a.property('user')
                res.body.body.should.have.a.property('token')
                res.body.status.should.have.property('message').eql("Account created successFully");
                userId = res.body.body.user._id;
                let userCredentials = {
                    email: "testuser@yopmail.com",
                    password: "12345678"
                }
                chai.request(server)
                    .post('/api/v1/web/users/sign-in')
                    .send(userCredentials)
                    .end((err, res) => {
                        res.should.have.status(200);
                        res.body.should.be.a('object');
                        res.body.body.should.have.a.property('token');
                        res.body.status.should.have.property('message').eql("Login SuccessFully");
                        token = res.body.body.token;
                        done();
                    })
            })

    })
    after(async function () {
        // await User.remove({})
    })
    it("should get the logged in user", function (done) {
        chai.request(server)
            .get('/api/v1/web/users/me')
            .set('Authorization', `Bearer ${token}`)
            .end((err, res) => {
                res.should.have.status(200);
                res.body.body.should.be.a('object');
                res.body.body.should.have.a.property('user');
                res.body.status.should.have.property('message').eql("success");
                done()
            })
    })
    it("should update the user whose id is passed in params", function (done) {
        let updateUser = {
            _id: userId,
            address: "123 street california",
            email: "testuser@yopmail.com",
            firstName: "fname",
            lastName: "lname",
            phoneNumber: "9200000000"
        }
        console.log("userId", userId)
        chai.request(server)
            .put(`/api/v1/web/users/update-user/${userId}`)
            .set('Authorization', `Bearer ${token}`)
            .send(updateUser)
            .end((err, res) => {
                res.should.have.status(200);
                res.body.should.be.a('object');
                res.body.status.should.have.property('message').eql("success");
                res.body.body.should.have.a.property('user');
                res.body.body.user.should.have.a.property('firstName').eql(updateUser.firstName);
                res.body.body.user.should.have.a.property('lastName').eql(updateUser.lastName);
                res.body.body.user.should.have.a.property('phoneNumber').eql(updateUser.phoneNumber);
                res.body.body.user.should.have.a.property('address').eql(updateUser.address);
                done()
            })
    })
    describe("/change-password", function () {
        it("should not update the password if password length < 8", function (done) {
            let changePassword = {
                confirmPassword: "12345",
                currentPassword: "12345678",
                newPassword: "12345"
            }
            chai.request(server)
                .put('/api/v1/web/users/change-password')
                .set('Authorization', `Bearer ${token}`)
                .send(changePassword)
                .end((err, res) => {
                    res.should.have.status(400);
                    res.body.status.should.have.a.property('message').eql("Password should be of minimum 8 charachters");
                    done()
                })
        })
        it("should not update the password if new password and confirm password does not match", function (done) {
            let changePassword = {
                confirmPassword: "12345678",
                currentPassword: "12345678",
                newPassword: "1234567890"
            }
            chai.request(server)
                .put('/api/v1/web/users/change-password')
                .set('Authorization', `Bearer ${token}`)
                .send(changePassword)
                .end((err, res) => {
                    res.should.have.status(400);
                    res.body.status.should.have.a.property('message').eql("New password and confirm password do not match");
                    done()
                })
        })
        it("should not update the password if current password is invalid", function (done) {
            let changePassword = {
                confirmPassword: "123456789",
                currentPassword: "1234567890",
                newPassword: "123456789"
            }
            chai.request(server)
                .put('/api/v1/web/users/change-password')
                .set('Authorization', `Bearer ${token}`)
                .send(changePassword)
                .end((err, res) => {
                    res.should.have.status(400);
                    // res.body.status.should.have.a.property(code).eql(400);
                    res.body.status.should.have.a.property('message').eql("Incorrect current password");
                    done()
                })
        })
        it("should update the password", function (done) {
            let changePassword = {
                confirmPassword: "12345678",
                currentPassword: "12345678",
                newPassword: "12345678"
            }
            chai.request(server)
                .put('/api/v1/web/users/change-password')
                .set('Authorization', `Bearer ${token}`)
                .send(changePassword)
                .end((err, res) => {
                    res.should.have.status(200);
                    res.body.body.should.have.a.property('user');
                    res.body.status.should.have.a.property('message').eql("Password updated successfully!");
                    done()
                })
        })
    })
    describe("/change-email", function () {
        it("should not change email of logged in user if password is invalid", function (done) {
            let changeEmail = {
                currentPassword: "123456789",
                newEmail: "testuser@yopmail.com"
            }
            chai.request(server)
                .put('/api/v1/web/users/change-email')
                .set('Authorization', `Bearer ${token}`)
                .send(changeEmail)
                .end((err, res) => {
                    res.should.have.status(200);
                    res.body.body.should.be.a('object');
                    res.body.body.should.have.a.property('error').eql("Password is incorrect!");
                    res.body.status.should.have.property('message').eql("Email updation failed!");
                    done();
                })
        })
        it("should change email of logged in user", function (done) {
            let changeEmail = {
                currentPassword: "12345678",
                newEmail: "testuser230@yopmail.com"
            }
            chai.request(server)
                .put('/api/v1/web/users/change-email')
                .set('Authorization', `Bearer ${token}`)
                .send(changeEmail)
                .end((err, res) => {
                    res.should.have.status(200);
                    res.body.body.should.be.a('object');
                    res.body.body.should.have.a.property('user');
                    res.body.body.user.should.have.a.property('email').eql(changeEmail.newEmail);
                    res.body.status.should.have.property('message').eql("Email updated successfully!");
                    done();
                })
        })
    })
})
})
