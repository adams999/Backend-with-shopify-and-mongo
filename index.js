'use strict';
var express = require('express');
var kraken = require('kraken-js');
var path = require('path');
var asyncMiddleware = require('./app/lib/response/asyncMiddleware');
var options, app;
var events = require('events');
var aws = require("aws-sdk");

var commonSettings = require('./config/settings.json');
/*
 * Create and configure application. Also exports application instance for use by tests.
 * See https://github.com/krakenjs/kraken-js#options for additional configuration options.
 */
options = {
  onconfig: function (config, next) {
    /*
     * Add any additional config setup or overrides here. `config` is an initialized
     * `confit` (https://github.com/krakenjs/confit/) configuration object.
     */

    next(null, config);
  }
};

app = module.exports = express();

/*app.get('/.well-known/acme-challenge/xOAK57n1f29-wnpvcJhSI-ujLXfiaB28EKZQbfGZwtA', function(req, res) {
	res.send('xOAK57n1f29-wnpvcJhSI-ujLXfiaB28EKZQbfGZwtA.GT5IuOXd3ngCMn7S7UUFUf20yDe91FJCH4ASS4sDl4k')	
})*/

app.use(express.static(__dirname + '/public')); // set the static files location /public/img will be /img for users

app.use(function(req, res, next) {
  res.header("Access-Control-Allow-Origin", "*");
  res.header('Access-Control-Allow-Methods', 'GET,PUT,POST,DELETE');
  res.header("Access-Control-Allow-Headers", "Origin, Cache-Control, X-Requested-With, Content-Type, Accept, Authorization");

  if ('OPTIONS' == req.method) {
    res.send(200);
  } else {
    next();
  }
});


var aws_remote_config={
  accessKeyId: commonSettings.aws_access_key_id,
  secretAccessKey: commonSettings.aws_secret_access_key,
  region: commonSettings.aws_region,
};
aws.config.update(aws_remote_config);

if(commonSettings.shouldRunDBInitScript)
  global.countries = require('./scripts/createCountriesData')();

global.eventEmitter = new events.EventEmitter();
global.commonFunctions = require('./app/lib/middlewares/common')
global.db = require('./app/models/index');

global.cronJob = require('./cronjobs')();
global.plan = require('./scripts/plans')();

global.log = require('./app/lib/logger');
global.appRoot = path.resolve(__dirname);
global.validation = require('./app/lib/middlewares/validations');
global.asyncMiddleware = asyncMiddleware;
global.kraken = app.kraken;
app.use(kraken(options));
app.on('start', function () {
  global.kraken = app.kraken;
  global.log.info('Application ready to serve requests.');
  global.log.info('Environment: %s', app.kraken.get('env:env'));
});
