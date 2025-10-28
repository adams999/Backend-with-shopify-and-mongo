var Users = require('../../../../models/users.js');
const {
  commonFunctions,
  db,
  validation
} = global;
var commonSettings = require('./../../../../../config/settings.json');
const _ = require('lodash');
module.exports = function (router) {
  router.get('/countries', asyncMiddleware(async (req, res, next) => {

    let countries = await db.Countries.find({
      deleted: false
    }).sort({name:1});

    res.http200({
      countries: _.uniqBy(countries, 'id')
    });
  }))

  router.get('/states/:country_id', asyncMiddleware(async (req, res, next) => {

    let states = await db.States.find({country_id: req.params.country_id,
      deleted: false
    }).sort({name:1});

    res.http200({
        states: _.uniqBy(states, 'id')
    });
  }))

  router.get('/cities/:state_id', asyncMiddleware(async (req, res, next) => {

    let cities = await db.Cities.find({ state_id: req.params.state_id
    }).sort({name:1});

    res.http200({
        cities: _.uniqBy(cities, 'id')
    });
  }))

  router.post('/create-countries', asyncMiddleware(async (req, res, next) => {

    console.log("creating countries")

    res.http200({
        states: states
    });
  }))
}
