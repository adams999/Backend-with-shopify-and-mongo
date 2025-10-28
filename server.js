'use strict';

var app = require('./index');
var http = require('http');
var webSockets = require('./app/lib/web_sockets'); 

var commonSettings = require('./config/settings.json');

var mongoose = require('mongoose');
mongoose.Promise = require('bluebird');
var mongoString = require('./config/mongo.json').url;

 var mongoString = commonSettings.data_base_url;
 
var mongoLogger = function(coll, method, query, doc) {
  global.log.debug(coll + '.' + method + '( ' + JSON.stringify(query) +  ', ' + JSON.stringify(doc) + ' )');
};

mongoose.set('debug', true); // mongoose.set('debug', mongoLogger)

// mongoose.connect(mongoString || 'mongodb://127.0.0.1:27017/simustream-web?authSource=admin', {user: 'admin', pass: '87nM53gA'}, function(error, db) {
mongoose.connect(mongoString, function(error, db) {
  if (error) {
    global.log.error(error);
	  console.log('Failed');
  } else {
    global.log.info('Connected to MongoDB');
	   console.log('Connected');
  }
});



var server = http.Server(app);
server.listen(process.env.PORT || 8000);

server.on('listening', function () {
  global.log.info('Server listening on http://localhost:%d', this.address().port);
});


global.io = require('socket.io').listen(server);
global.io.on('connection', webSockets.newConnection);

