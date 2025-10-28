var postmark = require("postmark");
var commonSettings = require('./../../../config/settings.json');
var client = new postmark.ServerClient(commonSettings.postmark_client_id);
const companyEmail = commonSettings.email_id
const company_url = commonSettings.dashboard_url
module.exports = {

  sendAPILimitEmail: async (object) => {

    client.sendEmailWithTemplate({
      "From": companyEmail,
      "To": object.email,
      "TemplateAlias": "plan-expired",
      "TemplateModel": {
        "product_name": "Simustream",
        "product_url": company_url,
        "name": object.name,
        "views": object.views,
        "plan_name": object.planName,
        "company_name": "Simustream",
        "company_address": "USA",
        "invite_sender_name": "Simustream",
        "invite_sender_organization_name": "invite_sender_organization_name_Value",
        "action_url": object.actionUrl,
        "support_email": "support_email_Value",
        "live_chat_url": "live_chat_url_Value",
        "help_url": "help_url_Value"
      }
    });

    return true;
  },

  sendAPILimitWarningEmail: async (object) => {

    client.sendEmailWithTemplate({
      "From": companyEmail,
      "To": object.email,
      "TemplateAlias": "plan-expiring",
      "TemplateModel": {
        "product_name": "Simustream",
        "product_url": company_url,
        "name": object.name,
        "views": object.views,
        "used_views": object.usedViews,
        "views_left": object.viewsLeft,
        "plan_name": object.planName,
        "company_name": "Simu",
        "company_address": "USA",
        "invite_sender_name": "SimuStream",
        "invite_sender_organization_name": "invite_sender_organization_name_Value",
        "action_url": "action_url_Value",
        "support_email": "support_email_Value",
        "live_chat_url": "live_chat_url_Value",
        "help_url": "help_url_Value"
      }
    });

    return true;
  },

  sendCardDeclinedEmail: async (object) => {

    client.sendEmailWithTemplate({
      "From": companyEmail,
      "To": object.email,
      "TemplateAlias": "invitation-20190508143214",
      "TemplateModel": {
        "product_name": "Simustream",
        "product_url": company_url,
        "name": object.name,
        "last_digits": object.lastDigits,
        "reason": object.reason,
        "company_name": "Simustream",
        "company_address": "USA",
        "invite_sender_name": "Simustream",
        "invite_sender_organization_name": "invite_sender_organization_name_Value",
        "action_url": "action_url_Value",
        "support_email": "support_email_Value",
        "live_chat_url": "live_chat_url_Value",
        "help_url": "help_url_Value"
      }
    });

    return true;
  },

  sendAccountUpgradeEmail: async (object) => {

    client.sendEmailWithTemplate({
      "From": companyEmail,
      "To": object.email,
      "TemplateAlias": "invitation-20190508143214",
      "TemplateModel": {
        "product_name": "Simustream",
        "product_url": company_url,
        "name": object.name,
        "last_digits": object.lastDigits,
        "reason": object.reason,
        "company_name": "Simustream",
        "company_address": "USA",
        "invite_sender_name": "Simustream",
        "invite_sender_organization_name": "invite_sender_organization_name_Value",
        "action_url": "action_url",
        "support_email": "support_email_Value",
        "live_chat_url": "live_chat_url_Value",
        "help_url": "help_url_Value"
      }
    });
    return true;
  },

  sendReferralInvite: async (object) => {

    client.sendEmailWithTemplate({
      "From": companyEmail,
      "To": object.email,
      "TemplateAlias": "referral-invitation",
      "TemplateModel": {
        "product_name": "Simustream",
        "product_url": company_url,
        "name": object.name,
        "company_name": "Simustream",
        "company_address": "USA",
        "invite_sender_name": object.name,
        "invite_sender_organization_name": "Simustream",
        "action_url": commonSettings.base_path + "/api/v1/web/users/redeem-referral-code?referralCode=" + object.referralCode,
        "support_email": "support_email_Value",
        "live_chat_url": "live_chat_url_Value",
        "help_url": commonSettings.dashboard_url,
        "referral_code": object.referralCode
      }
    });
    return true;
  },

  sendContactUsEmail: async (object) => {

    client.sendEmailWithTemplate({
      "From": object.senderEmail,
      "To": companyEmail,
      "TemplateAlias": "contact-us",
      "TemplateModel": {
        "product_name": "Simustream",
        "product_url": company_url,
        "name": object.name,
        "contact_email_sender_name": object.name,
        "contact_email_sender_email": object.senderEmail,
        "contact_us_message": object.contactMessage,
        "company_name": "Simustream",
        "company_address": "USA",
        "invite_sender_name": object.name,
        "invite_sender_organization_name": "Simustream",
        "support_email": "support_email_Value",
        "live_chat_url": "live_chat_url_Value",
      }
    });
    return true;
  },

  sendResetPasswordEmail: async (object) => {
    client.sendEmailWithTemplate({
      "From": companyEmail,
      "To": object.senderEmail,
      "TemplateAlias": "reset-password",
      "TemplateModel": {
        "product_name": "Simustream",
        "product_url": company_url,
        "name": object.name,
        "contact_email_sender_name": object.name,
        "contact_email_sender_email": object.senderEmail,
        "action_url": object.actionUrl,
        "company_name": "Simustream",
        "company_address": "USA",
        "invite_sender_name": object.name,
        "invite_sender_organization_name": "Simustream",
        "support_email": "support_email_Value",
        "live_chat_url": "live_chat_url_Value",
      }
    });
    return true;
  },
  sendLeadsDataEmail: async (object) => {
    client.sendEmailWithTemplate({
      "From": companyEmail,
      "To": object.email,
      "TemplateAlias": "form-lead-email",
      "TemplateModel": {
        "product_name": "Simustream",
        "form_name": object.formName,
        "form_display_name": object.formDisplayName,
        "product_url": company_url,
        "name": 'Simustream',
        "contact_email_sender_name": 'Simustream',
        "contact_email_sender_email": companyEmail,
        "contact_us_message": "object.leadData",
        "form_lead_data": object.leadData,
        "form_lead_Source_data": object.leadSourceInformation,
        "company_name": "Simustream",
        "company_address": "USA",
        "invite_sender_name": 'Simustream',
        "invite_sender_organization_name": "Simustream",
        "support_email": "support_email_Value",
        "live_chat_url": "live_chat_url_Value",
      }
    });
    return true;
  },
}