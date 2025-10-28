var commonSettings = require('./../../../../../config/settings.json');
var request_helper = require('./../rulive/request-helper')
var aws_remote_config = {
  accessKeyId: commonSettings.aws_access_key_id,
  secretAccessKey: commonSettings.aws_secret_access_key,
  region: commonSettings.aws_region,
};
const {
  commonFunctions,
  db,
  validation
} = global;
const aws_table_name = "streams";

var aws = require("aws-sdk");
var dynamoDB = new aws.DynamoDB.DocumentClient();
var ObjectId = require('mongodb').ObjectId;

async function updateEntry(streamId, sourceObject) {
  streamId = streamId.toString();
  let stream = await global.db.Streams.findOne({
    _id: streamId
  }).populate('user').lean();

  if (stream.user.webHook && stream.user.webHook != "" && stream.user.isCustom && stream.customVideoUrl && stream.isCustom) {
    var options = {
      method: 'POST',
      body: stream,
    }
    try {
      let response = await request_helper.request(stream.user.webHook, options);
      console.log("response===============>>>>: ", response);
    } catch (e) {
      console.log("Error: ", e)
    }
  }

  const params = {
    TableName: aws_table_name,
    Item: {
      "streamId": streamId,
      data: JSON.stringify(stream, 5)
    }
  };
  try {
    var result = await dynamoDB.put(params).promise();
    console.log(result);
  } catch (e) {
    console.log(e);
  }

}


async function deleteEntry(streamId) {
  var params = {
    TableName: aws_table_name,
    Key: {
      "streamId": streamId
    }
  };

  try {
    var result = await dynamoDB.delete(params).promise();
    console.log(result);
  } catch (e) {
    console.log(e);
  }
}

module.exports = {

  syncStream: function (streamId) {

    console.log("SYNC STREAM");
    updateEntry(streamId);

  },

  deleteStream: async function (streamId) {

    deleteEntry(streamId);
  },


  syncAffectedStreamsForProductId: async function (productId) {
    var findObj = {};
    if (productId)
      findObj = {
        "products.product": ObjectId(productId)
      };
    var streams = await global.db.Streams.find(findObj)
      .populate('video').populate('products.product').populate('storeId')
      .lean();
    streams.forEach(element => {
      updateEntry(element._id.toString(), element);
    });
  }
}
