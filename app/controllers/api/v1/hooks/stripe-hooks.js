const { commonFunctions, db, validation } = global;
const mailer = require("../../../../lib/mailer/emails");
module.exports = function(router) {
  router.post(
    "/charge-failed",
    asyncMiddleware(async (req, res, next) => {
      let { data, type } = req.body;
      let { object } = data;
      let user = {};

      if (object.failure_code == "card_declined") {
        user = await db.Users.findOne({
          paymentToken: object.customer
        });

        if (user) {
          mailer.sendCardDeclinedEmail({
            name: user.firstName,
            email: user.email,
            reason: object.failure_message,
            lastDigits: object.payment_method_details.card.last4
          });

          await db.Users.findByIdAndUpdate(
            user._id,
            {
              isCardExpired: true
            },
            {
              new: true
            }
          );
        }
      }

      res.http200(user);
    })
  );
};
