var Users = require('../../../../models/users.js');
var commonSettings = require('./../../../../../config/settings.json');
var SplitFactory = require('@splitsoftware/splitio').SplitFactory;


const {
  commonFunctions,
  db,
  validation
} = global;
const axios = require('axios');
const apiUrl = commonSettings.youtube_api_url + '/search?order=date&part=snippet&maxResults=50&channelId=';
const APIKey = '&key=' + commonSettings.youtube_api_key;

/**
 * javascript comment
 * @Author: andersson arellano
 * @Date: 2021-08-07 22:19:37
 * @Desc:  add initialization split
 */
var factory = SplitFactory({
  core: {
    authorizationKey: 'llp6bdoaesk04picuo80lhea1vdpmc8osteu',
  }
});

var client = factory.client();

module.exports = function (router) {
  router.get('/connect-channel/:channelId/:userId', asyncMiddleware(async (req, res, next) => {
    let userId = req.params.userId
    let channelId = req.params.channelId

    let data = await axios.get(apiUrl + channelId + APIKey)
    .catch((error) => {
        throw "No videos found from channel to import."
    });
    if(!data.data.items.length){
      throw "No videos found from channel to import."
    }

    let accountResponse = await axios.post("http://localhost:8000/api/v1/web/accounts/create-account", {
      userId: {
        _id: userId
      },
      accountType: 'youtube',
      title: 'Simu Stream',
      accessToken: req.params.channelId,
      domain: req.params.channelId,
    }, {
      headers: {
        Authorization: req.headers.authorization
      }
    })
    let newVideos = []
    let account = accountResponse.data.body.account
    if (account) {
      data.data.items.forEach(element => {
        newVideos.push({
          title: element.snippet.title,
          videoUrl: element.id.videoId,
          accountId: account._id,
          videoOriginalId: element.id.videoId,
          thumbnail: element.snippet.thumbnails.high.url,
          contentDetails: element.snippet.description,
          channelId: element.snippet.channelId,
          publishedAt: element.snippet.publishedAt
        })
      });

    }
    let videoResponse = await axios.post("http://localhost:8000/api/v1/web/videos/create-video", {
      videos: newVideos
    }, {
      headers: {
        Authorization: req.headers.authorization
      }
    })
    res.send({videos: newVideos , account:account, message: "Videos stored."})
  }))

  router.get('/refresh-channel/:id', asyncMiddleware(async (req, res, next) => {
    let id = req.params.id;
    if (id) {
      accountBody = {
        _id: id,
        deleted: false
      }
    }
    let account = await db.Accounts.findOne(accountBody)
    console.log("account",account);
    let newVideos = []

    /**
     * javascript comment
     * @Author: andersson arellano
     * @Date: 2021-08-07 22:28:35
     * @Desc:  implement feature flag of chennel-youtube
     */
    var treatment = client.getTreatment(
      'user_id', // unique identifier for your user
      'channel-youtube');

    if( treatment === 'on'){
      console.log("on");
      let videos = await db.Videos.find({accountId: account._id})
      let data = await axios.get(apiUrl + account.domain + APIKey)

      data.data.items.forEach((element)=>{
        let index = videos.findIndex(vid => vid.videoOriginalId == element.id.videoId )
        if(index == -1){
          newVideos.push({
            title: element.snippet.title,
            videoUrl: element.id.videoId,
            accountId: account._id,
            videoOriginalId: element.id.videoId,
            thumbnail: element.snippet.thumbnails.high.url,
            contentDetails: element.snippet.description,
            channelId: element.snippet.channelId,
            publishedAt: element.snippet.publishedAt
          });
        }
      });
    }else if ( treatment === 'off' ){
      let videos = await db.Videos.find({accountId: account._id})
      let data = await axios.get(apiUrl + account.domain + APIKey)

      data.data.items.forEach((element)=>{
        let index = videos.findIndex(vid => vid.videoOriginalId == element.id.videoId )
        if(index == -1){
          newVideos.push({
            title: element.snippet.title,
            videoUrl: element.id.videoId,
            accountId: account._id,
            videoOriginalId: element.id.videoId,
            thumbnail: element.snippet.thumbnails.high.url,
            contentDetails: element.snippet.description,
            channelId: element.snippet.channelId,
            publishedAt: element.snippet.publishedAt
          });
        }
      });
    }else {
      let videos = await db.Videos.find({accountId: account._id})
      let data = await axios.get(apiUrl + account.domain + APIKey)

      data.data.items.forEach((element)=>{
        let index = videos.findIndex(vid => vid.videoOriginalId == element.id.videoId )
        if(index == -1){
          newVideos.push({
            title: element.snippet.title,
            videoUrl: element.id.videoId,
            accountId: account._id,
            videoOriginalId: element.id.videoId,
            thumbnail: element.snippet.thumbnails.high.url,
            contentDetails: element.snippet.description,
            channelId: element.snippet.channelId,
            publishedAt: element.snippet.publishedAt
          });
        }
      });
    }
    console.log("new videos",newVideos);

   let videoResponse = await axios.post("http://localhost:8000/api/v1/web/videos/create-video", {
      videos: newVideos
    }, {
      headers: {
        Authorization: req.headers.authorization
      }
    });

    res.send({videos: newVideos , account:account, message: "Videos updated."});

  }));


}
