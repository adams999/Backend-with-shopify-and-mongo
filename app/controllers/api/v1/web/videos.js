var Users = require('../../../../models/users.js');
const {
  commonFunctions,
  db,
  validation
} = global;
const axios = require('axios');
var commonSettings = require('./../../../../../config/settings.json');
const _ = require('lodash')
const apiUrl = commonSettings.youtube_api_url + '/videos?part=contentDetails&id=';
const APIKey = '&key=' + commonSettings.youtube_api_key;

module.exports = function (router) {
  router.post('/create-video', asyncMiddleware(async (req, res, next) => {
    if (!req.body.videos) {
      throw "Video is required."
    }
    req.body.user = req.user._id;
    let video = await db.Videos.create(req.body.videos);
    res.http200({
      video: video,
      message: "Video created successFully",
    });
  }))

  router.get('/:accoutnId', asyncMiddleware(async (req, res, next) => {
    let videos = await db.Videos.find({
      accountId: req.params.accoutnId,
      deleted: false
    }).sort({ publishedAt: -1 })
    res.http200({
      videos: videos
    });
  }))

  router.get('/single-video/:videoId', asyncMiddleware(async (req, res, next) => {
    let video = await db.Videos.findOne({ _id: req.params.videoId, deleted: false });
    let videoId = video.videoOriginalId
    let singleVideo = await axios.get(apiUrl + videoId + APIKey)
    let time = singleVideo.data.items[0].contentDetails.duration.split("PT")[1]
    let seconds
    let minutes
    let hours
    let videoDuration

    console.log("Total Time PT format", time)
    if (time.search('H') > -1 && time.search('M') > -1 && time.search('S') > -1) {
      hours = time.split("H")
      minutes = hours[1].split("M")
      seconds = minutes[1].split("S")[0]
      hours = hours[0]
      minutes = minutes[0]
      videoDuration = (parseInt(hours) * 3600) + (parseInt(minutes) * 60) + parseInt(seconds)
      console.log("videoDuration with hour", videoDuration)
    }

    if (time.search('H') < 0 && time.search('M') > -1 && time.search('S') > -1) {
      minutes = time.split("M")
      seconds = minutes[1].split("S")[0]
      videoDuration = ''
      minutes = minutes[0]
      videoDuration = (parseInt(minutes) * 60) + parseInt(seconds)
      seconds = time.split("S")[0]
      console.log("videoDuration with minutes", videoDuration)
    }

    if (time.search('H') < 0 && time.search('M') < 0 && time.search('S') > -1) {
      seconds = time.split("S")[0]
      videoDuration = parseInt(seconds)
      console.log("videoDuration with seconds", videoDuration)
    }

    if (time.search('H') > -1 && time.search('M') < 0 && time.search('S') < 0) {
      hours = time.split("H")[0]
      videoDuration = parseInt(hours) * 3600
      console.log("videoDuration with seconds", videoDuration)
    }

    if (time.search('H') < 0 && time.search('M') > -1 && time.search('S') < 0) {
      minutes = time.split("M")[0]
      videoDuration = parseInt(minutes) * 60
      console.log("videoDuration with seconds", videoDuration)
    }

    if (time.search('H') < 0 && time.search('M') < 0 && time.search('S') > -1) {
      seconds = time.split("S")[0]
      videoDuration = parseInt(seconds)
      console.log("videoDuration with seconds", videoDuration)
    }

    res.http200({
      video: video,
      videoDuration: videoDuration
    });
  }))
}
