var Users = require('../../../../models/users.js');
const {
  commonFunctions,
  db,
  validation
} = global;
var commonSettings = require('./../../../../../config/settings.json');

module.exports = function (router) {
  router.get('/company-information', asyncMiddleware(async (req, res, next) => {

    let companyInfo = await db.CompanyInfos.findOne({
      deleted: false,
      user: req.user._id
    });
    res.http200({
        companyInfo: companyInfo
    });
  }))

  router.post('/add-company-information', asyncMiddleware(async (req, res, next) => {
    let companyInfos
    if(Object.values(req.body).length<=0){
        throw "No company information added."
    }
    let companyInfo = await db.CompanyInfos.findOne({
        deleted: false,
        user: req.user._id
      });
      if(!companyInfo){
        req.body.user = req.user._id
        companyInfos  = await db.CompanyInfos.create(req.body);
      }
      else{
        companyInfos  = await db.CompanyInfos.findByIdAndUpdate(companyInfo._id, req.body,{
            new: true
          });
      }
    res.http200({
        companyInfos: companyInfos
    });
  }))
}
