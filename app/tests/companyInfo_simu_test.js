const User = require('../models/users');
const {
    commonFunctions,
} = global;
const companyInfos = require('../models/companyInfos');

describe("companyInfo", function () {
    describe("company Info Tests", function () {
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
            await companyInfos.remove({})
        })
        describe("/add-company-information", function () {
            it("should throw error if company info is empty", function (done) {
                chai.request(server)
                    .post('/api/v1/web/companyInfos/add-company-information')
                    .set('Authorization', `Bearer ${token}`)
                    .send()
                    .end((err, res) => {
                        res.should.have.status(400)
                        res.body.should.have.a.property('status')
                        res.body.status.should.have.a.property('message').eql('No company information added.')
                        done()
                    })
            })
            it("should create company info", function (done) {
                let companyInfo = {
                    name: "simustream",
                    type: "alpha",
                    user: userId,
                    ein: "111",
                    website: "simustream.com",
                    phone: "12122221212",
                    country: "USA",
                    address: "New street 122",
                    city: "New york",
                    postalCode: "1199"
                }
                chai.request(server)
                    .post('/api/v1/web/companyInfos/add-company-information')
                    .set('Authorization', `Bearer ${token}`)
                    .send(companyInfo)
                    .end((err, res) => {
                        res.should.have.status(200)
                        res.body.should.have.a.property('status')
                        res.body.status.should.have.a.property('message').eql("success");
                        res.body.should.have.a.property('body')
                        res.body.body.should.have.a.property('companyInfos')
                        res.body.body.companyInfos.should.be.a('object')
                        res.body.body.companyInfos.should.have.a.property('name').eql(companyInfo.name)
                        res.body.body.companyInfos.should.have.a.property('type').eql(companyInfo.type)
                        res.body.body.companyInfos.should.have.a.property('ein').eql(companyInfo.ein)
                        res.body.body.companyInfos.should.have.a.property('website').eql(companyInfo.website)
                        res.body.body.companyInfos.should.have.a.property('phone').eql(companyInfo.phone)
                        res.body.body.companyInfos.should.have.a.property('country').eql(companyInfo.country)
                        res.body.body.companyInfos.should.have.a.property('address').eql(companyInfo.address)
                        res.body.body.companyInfos.should.have.a.property('city').eql(companyInfo.city)
                        res.body.body.companyInfos.should.have.a.property('postalCode').eql(companyInfo.postalCode)
                        done()
                    })
            })
        })
        describe("/company-information", function () {
            it("should get logged in user company info", function (done) {
                chai.request(server)
                    .get('/api/v1/web/companyInfos/company-information')
                    .set('Authorization', `Bearer ${token}`)
                    .end((err, res) => {
                        res.should.have.status(200)
                        res.body.should.have.a.property('status')
                        res.body.should.have.a.property('body')
                        res.body.body.should.have.a.property('companyInfo')
                        res.body.body.companyInfo.should.be.a('object')
                        res.body.status.should.have.a.property('message').eql('success')
                        done()
                    })
            })
        })
    })
})