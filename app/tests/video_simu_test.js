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
const Videos = require('../models/videos');
// const Accounts = require('../models/accounts');
// let mongoServer;

describe('video', function () {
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
    //             await Videos.remove({})
    //         });
    // })

    // after(async function () {
    //     await mongoose.connection.close();
    //     await mongoose.disconnect();
    //     await mongoServer.stop();
    // })

    describe("video tests", function () {
        let token;
        let videoId;
        let vidData;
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
            await Videos.remove({})
        })
        describe('/create-video', function () {
            it('should throw error if the video is not provided', function (done) {
                chai.request(server)
                    .post('/api/v1/web/videos/create-video')
                    .set('Authorization', `Bearer ${token}`)
                    .send()
                    .end((err, res) => {
                        res.should.have.status(400)
                        res.body.should.have.a.property('status')
                        res.body.status.should.have.a.property('message').eql("Video is required.");
                        done()
                    })
            })
            it('should create video', function (done) {
                vidData = {
                    videos: {
                        title: "2018 Ford Mustang GT Premium Reviewed",
                        videoOriginalId: "JKdurugtJJw",
                        thumbnail: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRJvFseJcMUQi7NtlKPV7LFwCPXYzumbyUVgO4PHRfeBSvwzrj2rg",
                        videoUrl: "https://www.youtube.com/watch?v=JKdurugtJJw",
                        contentDetails: "Ryan travels to the California desert to test the newer, faster, better, 2018 Ford Mustang GT. Sound levels, launch control and line lock are all looked at in this review",
                        accountId: "5ca1e5443ae8f60b0ccd63b7"
                    }
                }
                chai.request(server)
                    .post('/api/v1/web/videos/create-video')
                    .set('Authorization', `Bearer ${token}`)
                    .send(vidData)
                    .end((err, res) => {
                        res.should.have.status(200)
                        res.body.should.have.a.property('status');
                        res.body.status.should.have.a.property('message').eql("Video created successFully");
                        res.body.should.have.a.property('body');
                        res.body.body.should.have.a.property('video');
                        res.body.body.video.should.have.a.property('title').eql(vidData.videos.title);
                        res.body.body.video.should.have.a.property('videoOriginalId').eql(vidData.videos.videoOriginalId);
                        res.body.body.video.should.have.a.property('videoUrl').eql(vidData.videos.videoUrl);
                        res.body.body.video.should.have.a.property('contentDetails').eql(vidData.videos.contentDetails);
                        res.body.body.video.should.have.a.property('accountId').eql(vidData.videos.accountId);
                        res.body.body.video.should.have.a.property('isActive')
                        videoId = res.body.body.video._id;
                        done()
                    })
            })
        })
        describe('/single-video/:videoId', function () {
            it("should give error if there is no video against videoId", function (done) {
                chai.request(server)
                    .get('/api/v1/web/videos/single-video/5d5544d7e949a44cb0ccb8cb')
                    .set('Authorization', `Bearer ${token}`)
                    .end((err, res) => {
                        res.should.have.a.status(400)
                        res.body.should.have.a.property('status')
                        res.body.status.should.have.a.property('code').eql(400)
                        res.body.status.should.have.a.property('message').eql("Cannot read property 'videoOriginalId' of null")
                        done()
                    })
            })

            it("should get the video by videoId", function (done) {
                chai.request(server)
                    .get(`/api/v1/web/videos/single-video/${videoId}`)
                    .set('Authorization', `Bearer ${token}`)
                    .end((err, res) => {
                        res.should.have.a.status(200)
                        res.body.should.have.a.property('status')
                        res.body.status.should.have.a.property('message').eql('success')
                        res.body.should.have.a.property('body');
                        res.body.body.should.have.a.property('video');
                        res.body.body.video.should.have.a.property('title').eql(vidData.videos.title);
                        res.body.body.video.should.have.a.property('videoOriginalId').eql(vidData.videos.videoOriginalId);
                        res.body.body.video.should.have.a.property('videoUrl').eql(vidData.videos.videoUrl);
                        res.body.body.video.should.have.a.property('contentDetails').eql(vidData.videos.contentDetails);
                        res.body.body.video.should.have.a.property('accountId').eql(vidData.videos.accountId);
                        res.body.body.video.should.have.a.property('isActive')
                        res.body.body.video.should.have.a.property('_id').eql(videoId)
                        done()
                    })
            })
        })
        describe('/:accountId', function () {
            it("should not give videos if there are no videos of accountId", function (done) {
                chai.request(server)
                    .get('/api/v1/web/videos/5d5544d7e949a44cb0ccb8cb')
                    .set('Authorization', `Bearer ${token}`)
                    .end((err, res) => {
                        res.should.have.a.status(200)
                        res.body.should.have.a.property('status')
                        res.body.status.should.have.a.property('code').eql(200)
                        res.body.status.should.have.a.property('message').eql("success")
                        res.body.should.have.a.property('body')
                        res.body.body.should.have.a.property('videos')
                        res.body.body.videos.should.be.an('array')
                        res.body.body.videos.should.have.lengthOf(0)
                        done()
                    })
            })
            it("should get all the videos by accountId", function (done) {
                chai.request(server)
                    .get(`/api/v1/web/videos/${vidData.videos.accountId}`)
                    .set('Authorization', `Bearer ${token}`)
                    .end((err, res) => {
                        res.should.have.a.status(200)
                        res.body.should.have.a.property('status')
                        res.body.status.should.have.a.property('code').eql(200)
                        res.body.status.should.have.a.property('message').eql("success")
                        res.body.should.have.a.property('body')
                        res.body.body.should.have.a.property('videos')
                        res.body.body.videos.should.be.an('array')
                        res.body.body.videos.length.should.be.above(0)
                        done()
                    })
            })
            it("should give error if accountId is not provided", function (done) {
                chai.request(server)
                    .get(`/api/v1/web/videos`)
                    .set('Authorization', `Bearer ${token}`)
                    .end((err, res) => {
                        res.should.have.a.status(200)
                        res.should.have.a.property('text')
                        res.text.should.have.be.a('string')
                        res.text.should.include('Simustream API V1')
                        res.text.should.include('Welcome to SimuStream API')
                        res.text.should.include('Would you like some tea ? ')
                        done()
                    })
            })
        })
    })
})