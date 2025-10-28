var crypto = require('crypto');
var jwt = require('jsonwebtoken');

module.exports = {
    getHashedPassword: function (password) {
        return crypto.createHash('sha256').update(password).digest('base64')
    },

    createToken: function (object, expiresIn) {
        let options = {};
        if (expiresIn) {
            options.expiresIn = expiresIn
        }
        return jwt.sign(object, global.kraken.get('app:jwtSecret'), options)
    },

    generateRandomCode: function makeid(length) {
        var result = '';
        var characters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
        var charactersLength = characters.length;
        for (var i = 0; i < length; i++) {
            result += characters.charAt(Math.floor(Math.random() * charactersLength));
        }
        return result;
    },
    urlExtract: (url) => {
        var host;
        var path
        //find & remove protocol (http, ftp, etc.) and get host

        if (url.indexOf("//") > -1) {
            host = url.split('/')[2];
        }
        else {
            host = url.split('/')[0];
        }

        //find & remove port number
        host = host.split(':')[0];
        //find & remove "?"
        host = host.split('?')[0];
        path = url.split(host)[1]

        let updatedUrl = {
            host,
            path
        }
        return updatedUrl;
    },
    getClientIP(req){
        return req.headers['x-forwarded-for'] || req.connection.remoteAddress;
    }
}