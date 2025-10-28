var commonSettings = require('../../config/settings.json');
var stripe = require('stripe')(commonSettings.stripe_secret_key);

module.exports = {

    createToken: function (req, cb) {
        var card = req.card,
            errors = [];
        if (!card) {
            errors.push('card info is required.');
        }

        if (errors.length > 0) {
            cb(errors, null);
        } else {
            stripe.tokens.create({
                card: card
            }, function (err, customer) {
                if (err) {
                    cb(err, null);
                } else {
                    if (!customer || !customer.id) {
                        cb('Unknown error occurred.', null);
                    } else {
                        cb(null, customer);
                    }
                }
            });
        }
    }
};