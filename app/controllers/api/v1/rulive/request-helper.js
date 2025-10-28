var fetch = require('isomorphic-unfetch')
var aws4 = require('aws4')
var appConfig = require('../../../../../config/settings.json')
const {
  commonFunctions,
  db,
  validation
} = global;
module.exports = {
  request: (path, options) => {
    return new Promise(async (resolve, reject) => {
      try {
        let updatedUrl = commonFunctions.urlExtract(path)
        const accessKeyId = appConfig.ru_live_config.access_key_id;
        const secretAccessKey = appConfig.ru_live_config.secret_access_key;
        const method = options.method || "GET";
        let { body } = options;
        const credentials = {
          accessKeyId: accessKeyId,
          secretAccessKey: secretAccessKey
        };
        let headers = {};

        let opts = {
          service: "execute-api",
          method: method,
          region: "us-east-1",
          host: updatedUrl.host,
          path: updatedUrl.path
        };
        if (method == "POST") {
          headers = {
            "Content-Type": "application/json",
            "Content-Length": body.length
          };
          body = JSON.stringify(body);
          opts.headers = headers;
          opts.body = body;
        }

        aws4.sign(opts, credentials);

        const res = await fetch(`${path}`, {
          method: opts.method,
          headers: opts.headers,
          body: opts.body
        });

        const data = await res.json();

        if (res.status != 200) {
          return reject({
            message: data.message
          });
        }

        return resolve(data);
      } catch (e) {
        reject({
          message: "Something went wrong !",
          details: e
        });
      }
    });
  },
}
