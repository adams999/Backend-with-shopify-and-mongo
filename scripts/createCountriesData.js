const {

  _,
  moment,
  validation,
  commonFunctions
} = global;

var db = require('../app/models/index');

var citiesData = []
var countriesData = []
var statesData = []

citiesData = require('./../json-data/cities.json')
countriesData = require('./../json-data/countries.json')
statesData = require('./../json-data/states.json')

module.exports = async function () {

  var createCities = async () => {
    let citiesDataCheck = await db.Cities.find({
      deleted: false
    })
    let cities
    if (!citiesDataCheck.length) {
      citiesData.forEach(async (city) => {
        cities = await db.Cities.create(city)
      });
    }
  }

  createCountries = async () => {
    let countriesDataCheck = await db.Countries.find({
      deleted: false
    })
    let countries
    if (!countriesDataCheck.length) {
      countriesData.forEach(async (country) => {
        countries = await db.Countries.create(country)
      });
    }
  }

  createStates = async () => {
    let statesDataCheck = await db.States.find({
      deleted: false
    })
    let states
    if (!statesDataCheck.length) {
      statesData.forEach(async (state) => {
        states = await db.States.create(state)
      });
    }
  }
  await Promise.all([createCities(), createCountries(), createStates()])
  // await createCities();
  // await createCountries();
  // await createStates();
}
