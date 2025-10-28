module.exports = {

  changePassword: function (req, res, next) {

    let error = "";
    if (req.user.password != global.commonFunctions.getHashedPassword(req.body.currentPassword)) {
      error = "Incorrect current password";
    } else if (req.body.newPassword != req.body.confirmPassword) {
      error = "New password and confirm password do not match";
    }
    if (error) {
      return res.http400(error)
    }
    next();
  },

  passwordLengthChecker: function (req, res, next) {

    if (req.body.newPassword) {
      if (req.body.newPassword.length < 8 || req.body.confirmPassword.length < 8) {
        return res.http400("Password should be of minimum 8 charachters")
      }
      next();
    } else {
      next();
    }
  },

  passwordConfirmation: function (req, res, next) {

    if (req.body.newPassword != req.body.confirmPassword) {
      return res.http400("New password and confirm password do not match")
    }
    next();
  }
}
