// var mongoose = require('mongoose');
// const { MongoMemoryServer } = require('mongodb-memory-server');
const User = require('../models/users');
// const chai = require('chai');
// let chaiHttp = require('chai-http');
// let should = chai.should();
// let server = require('../../index');
// chai.use(chaiHttp);
const {
    commonFunctions,
    validation
} = global;
const Streams = require('../models/streams');
let mongoServer;

describe('stream test setup', function () {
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
    //             await Streams.remove({})
    //         });
    //     // this.sandbox = sinon.createSandbox()
    // })
    // after(async function () {
    //     await mongoose.connection.close();
    //     await mongoose.disconnect();
    //     await mongoServer.stop();
    //     // this.sandbox = sinon.sandbox.restore()
    // })

    describe("stream tests", function () {
        let token;
        let userId;
        let stream;
        let pub_streamId;
        let unpub_streamId;
        before(async function () {
            let usersall = await User.deleteMany({})
            console.log("all users", usersall)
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
            token = await commonFunctions.createToken({
                _id: user._id,
                email: user.email,
                password: user.password,
                model: 'Users'
            });
        })
        after(async function () {
            await User.remove({})
            await Streams.remove({})
        })
        describe('/create-stream', function () {
            it("should not create stream when payload is empty", function (done) {
                // console.log("token",token);
                chai.request(server)
                    .post('/api/v1/web/streams/create-stream')
                    .set('Authorization', `Bearer ${token}`)
                    .send(stream)
                    .end((err, res) => {
                        res.should.have.status(400)
                        done()
                    })
            })
            it("should create stream with status publish", function (done) {
                stream = {
                    name: "Stream 1",
                    user: userId,
                    description: "New Stream",
                    status: "publish",
                    products: [],
                    video: "5d4160316a7f921d046820f4",
                    customVideoUrl: "",
                    isCustom: false
                }
                chai.request(server)
                    .post('/api/v1/web/streams/create-stream')
                    .set('Authorization', `Bearer ${token}`)
                    .send(stream)
                    .end((err, res) => {
                        res.should.have.status(200)
                        res.body.should.have.a.property('body')
                        res.body.should.have.a.property('status')
                        res.body.status.should.have.a.property('message').eql('success')
                        res.body.body.should.have.a.property('stream')
                        res.body.body.stream.should.have.a.property('description').eql(stream.description);
                        res.body.body.stream.should.have.a.property('status').eql(stream.status);
                        res.body.body.stream.should.have.a.property('thumbnail');
                        pub_streamId = res.body.body.stream._id;
                        done()
                    })
            })
            it("should create stream with status other than published", function (done) {
                stream = {
                    name: "Stream 2",
                    user: userId,
                    description: "This is stream 2",
                    status: "archive",
                    products: [],
                    video: "5d4160316a7f921d046820f4",
                    customVideoUrl: "",
                    isCustom: false
                }
                chai.request(server)
                    .post('/api/v1/web/streams/create-stream')
                    .set('Authorization', `Bearer ${token}`)
                    .send(stream)
                    .end((err, res) => {
                        res.should.have.status(200)
                        res.body.should.have.a.property('body')
                        res.body.should.have.a.property('status')
                        res.body.status.should.have.a.property('message').eql('success')
                        res.body.body.should.have.a.property('stream')
                        res.body.body.stream.should.have.a.property('description').eql(stream.description);
                        res.body.body.stream.should.have.a.property('status').eql(stream.status);
                        res.body.body.stream.should.have.a.property('thumbnail');
                        unpub_streamId = res.body.body.stream._id;
                        done()
                    })
            })
        })

        describe('/get-single-stream/:streamId', function () {
            it("should not get the stream if the stream is not published", function (done) {
                // console.log("published stream id", unpub_streamId)
                chai.request(server)
                    .get(`/api/v1/web/streams/get-single-stream/${unpub_streamId}`)
                    .set('Authorization', `Bearer ${token}`)
                    .end((err, res) => {
                        res.should.have.status(400)
                        res.body.should.be.a('object');
                        res.body.should.have.a.property('status')
                        res.body.status.should.have.a.property('code').eql(400)
                        res.body.status.should.have.a.property('message').eql("This stream cannot be viewed. Please contact Simustream at www.simustream.com for further details.")
                        done()
                    })
            })

            it("should get the stream if the stream is published", function (done) {
                // console.log('unpublisadfs sadfsdafadsfadsfsadfsadf tres id', pub_streamId);
                chai.request(server)
                    .get(`/api/v1/web/streams/get-single-stream/${pub_streamId}`)
                    .set('Authorization', `Bearer ${token}`)
                    .end((err, res) => {
                        res.should.have.status(200)
                        res.body.should.be.a('object');
                        res.body.should.have.a.property('body')
                        res.body.body.should.have.a.property('stream')
                        res.body.body.stream.should.have.a.property('_id').eql(pub_streamId)
                        res.body.status.should.have.a.property('message').eql("success")
                        done()
                    })
            })

        })

        describe('/update-single-stream/:streamId', function () {
            it("should update the stream status to unpublish and unarchive it", function (done) {
                stream = {
                    name: "Stream 1",
                    user: userId,
                    description: "New Stream",
                    status: "unpublish",
                    products: [],
                    video: "5d4160316a7f921d046820f4",
                    customVideoUrl: "",
                    isCustom: false,
                    isArchive: false
                }
                chai.request(server)
                    .put(`/api/v1/web/streams/update-stream/${pub_streamId}`)
                    .set('Authorization', `Bearer ${token}`)
                    .send(stream)
                    .end((err, res) => {
                        res.should.have.status(200)
                        res.body.should.be.a('object');
                        res.body.should.have.a.property('body')
                        res.body.body.should.have.a.property('stream')
                        res.body.should.have.a.property('status')
                        res.body.status.should.have.a.property('message').eql("Stream updated successfully")
                        done()
                    })

            })
            it("should update the stream status to publish and archive it", function (done) {
                stream = {
                    name: "Stream 1",
                    user: userId,
                    description: "New Stream",
                    status: "publish",
                    products: [],
                    video: "5d4160316a7f921d046820f4",
                    customVideoUrl: "",
                    isCustom: false,
                    isArchive: true
                }
                chai.request(server)
                    .put(`/api/v1/web/streams/update-stream/${pub_streamId}`)
                    .set('Authorization', `Bearer ${token}`)
                    .send(stream)
                    .end((err, res) => {
                        res.should.have.status(200)
                        res.body.should.be.a('object');
                        res.body.should.have.a.property('body')
                        res.body.body.should.have.a.property('stream')
                        res.body.should.have.a.property('status')
                        res.body.status.should.have.a.property('message').eql("Stream updated successfully")
                        done()
                    })

            })
            it("should return error if stream does not exist", function (done) {
                stream = {
                    name: "Stream 1",
                    user: userId,
                    description: "New Stream",
                    status: "archive",
                    products: [],
                    video: "5d4160316a7f921d046820f4",
                    customVideoUrl: "",
                    isCustom: false
                }
                chai.request(server)
                    .put('/api/v1/web/streams/update-stream/5d38305e211e7d2cfc903089')
                    .set('Authorization', `Bearer ${token}`)
                    .send(stream)
                    .end((err, res) => {
                        res.should.have.status(400)
                        res.body.should.be.a('object');
                        res.body.should.have.a.property('status')
                        res.body.status.should.have.a.property('code').eql(400)
                        res.body.status.should.have.a.property('message').eql("Cannot read property '_id' of null")
                        done()
                    })
            })
        })

        describe('/update-stream/:streamId', function () {
            it("should update stream by stream id", function (done) {
                stream = {
                    name: "Stream One",
                    user: userId,
                    description: "This stream is updated",
                    status: "unpublish",
                    products: [],
                    video: "5d4160316a7f921d046820f4",
                    customVideoUrl: "",
                    isCustom: false
                }
                chai.request(server)
                    .put(`/api/v1/web/streams/update-stream/${pub_streamId}`)
                    .set('Authorization', `Bearer ${token}`)
                    .send(stream)
                    .end((err, res) => {
                        res.should.have.status(200)
                        res.body.should.be.a('object');
                        res.body.should.have.a.property('body')
                        res.body.body.should.have.a.property('stream')
                        res.body.should.have.a.property('status')
                        res.body.status.should.have.a.property('message').eql("Stream updated successfully")
                        res.body.body.stream.should.have.a.property('description').eql(stream.description)
                        res.body.body.stream.should.have.a.property('status').eql(stream.status)
                        res.body.body.stream.should.have.a.property('name').eql(stream.name)
                        done()
                    })
            })
            it('should throw error if stream does not exist', function (done) {
                stream = {
                    name: "Stream 1",
                    user: userId,
                    description: "New Stream",
                    status: "archive",
                    products: [],
                    video: "5d4160316a7f921d046820f4",
                    customVideoUrl: "",
                    isCustom: false
                }
                chai.request(server)
                    .put('/api/v1/web/streams/update-stream/5d38305e211e7d2cfc903089')
                    .set('Authorization', `Bearer ${token}`)
                    .send(stream)
                    .end((err, res) => {
                        res.should.have.status(400)
                        res.body.should.be.a('object');
                        res.body.should.have.a.property('status')
                        res.body.status.should.have.a.property('code').eql(400)
                        res.body.status.should.have.a.property('message').eql("Cannot read property '_id' of null")
                        done()
                    })
            })
        })
        describe('/all-streams', function () {
            it("should get all streams that are archived with their total sales and total views", function (done) {
                chai.request(server)
                    .get('/api/v1/web/streams/all-streams?isArchive=true')
                    .set('Authorization', `Bearer ${token}`)
                    .end((err, res) => {
                        res.should.have.status(200);
                        res.body.should.be.a('object');
                        res.body.should.have.a.property('status');
                        res.body.status.should.have.a.property('message').eql('success');
                        res.body.body.should.have.a.property('streams')
                        res.body.body.streams.should.be.a('array');
                        res.body.body.should.have.a.property('count');
                        res.body.body.should.have.a.property('totalSales');
                        res.body.body.should.have.a.property('totalViews');
                        done()
                    })
            })
            it("should get all streams that are unarchived with their total sales and total views", function (done){
                chai.request(server)
                    .get('/api/v1/web/streams/all-streams?isArchive=false')
                    .set('Authorization', `Bearer ${token}`)
                    .end((err, res) => {
                        res.should.have.status(200);
                        res.body.should.be.a('object');
                        res.body.should.have.a.property('status');
                        res.body.status.should.have.a.property('message').eql('success');
                        res.body.body.should.have.a.property('streams')
                        res.body.body.streams.should.be.a('array');
                        res.body.body.should.have.a.property('count');
                        res.body.body.should.have.a.property('totalSales');
                        res.body.body.should.have.a.property('totalViews');
                        done()
                    })
            })
            it("should return empty response if query param isArchive is missing",function(done){
                chai.request(server)
                    .get('/api/v1/web/streams/all-streams')
                    .set('Authorization', `Bearer ${token}`)
                    .end((err, res) => {
                        res.should.have.status(200);
                        res.body.should.be.a('object');
                        res.body.should.have.a.property('status');
                        res.body.status.should.have.a.property('message').eql('success');
                        res.body.body.should.have.a.property('streams');
                        res.body.body.streams.should.be.an('array');
                        res.body.body.streams.should.have.lengthOf(0);
                        res.body.body.should.have.a.property('count').eql(0);
                        res.body.body.should.have.a.property('totalSales').eql("0.00");
                        res.body.body.should.have.a.property('totalViews').eql(0);
                        done()
                    })
            })
        })

        describe('/',function(){
            it("should get atmost 10 archived streams",function(done){
                chai.request(server)
                    .get('/api/v1/web/streams/?limit=10&offset=0&isArchive=false')
                    .set('Authorization', `Bearer ${token}`)
                    .end((err,res) => {
                        res.should.have.status(200);
                        res.body.should.be.a('object');
                        res.body.should.have.a.property('status');
                        res.body.status.should.have.a.property('message').eql('success');
                        res.body.body.should.have.a.property('streams');
                        res.body.body.streams.should.be.an('array');
                        (res.body.body.streams.length).should.be.below(11);
                        done()
                    })
            })
            it("should return empty response if query param isArchive is missing",function(done){
                chai.request(server)
                    .get('/api/v1/web/streams/?limit=10&offset=0')
                    .set('Authorization', `Bearer ${token}`)
                    .end((err, res) => {
                        res.should.have.status(200);
                        res.body.should.be.a('object');
                        res.body.should.have.a.property('status');
                        res.body.status.should.have.a.property('message').eql('success');
                        res.body.body.should.have.a.property('streams');
                        res.body.body.streams.should.be.an('array');
                        res.body.body.streams.should.have.lengthOf(0);
                        res.body.body.should.have.a.property('count').eql(0);
                        done()
                    })
            })
           
        })
    })
})