const {
    commonFunctions,
    db,
    validation
} = global;

let commonSettings = require('./../../../../../config/settings.json');
let mailer = require('./../../../../lib/mailer/emails');
const axios = require('axios');

module.exports = function (router) {
    router.get('/:formType', asyncMiddleware(async (req, res, next) => {
        if (!req.params.formType) return res.http400('Form Type is Missing!!');

        let sortBy = {};
        let condition = {
            deleted: false,
            user: req.user._id,
            type: req.params.formType
        };

        if (req.query.sortBy) {
            sortBy[req.query.sortBy] = -1;

        } else {
            sortBy['createdAt'] = -1;
        }

        if (req.query.search) {
            condition.$or = [{
                name: {
                    $regex: req.query.search,
                    $options: 'i'
                },
            }]
        }

        if (req.query.isActive) {
            condition.isActive = req.query.isActive;
        }

        let leadsForms = await db.LeadsForms.find(condition).sort(sortBy).skip(parseInt(req.query.offset)).limit(parseInt(req.query.limit));

        res.http200({
            leadsForms,
            count: leadsForms.length
        });
    }));

    router.get('/leads-count/:formType', asyncMiddleware(async (req, res, next) => {
        let condition = {
            deleted: false,
            user: req.user._id,
            type: req.params.formType
        };

        if (req.param.formType) return res.http400('Form Type is Missing!!');

        if (req.query.isActive) {
            condition.isActive = req.query.isActive;
        }

        let totalLeads = await db.LeadsForms.countDocuments({ deleted: false, user: req.user._id, type: req.params.formType });

        res.http200({
            totalLeads
        });
    }))

    router.get('/lead-form/:leadId', asyncMiddleware(async (req, res, next) => {

        let leadForm = await db.LeadsForms.findOne({ _id: req.params.leadId, user: req.user._id, });

        if (!leadForm) {
            return res.http400('No lead form found!!');
        }
        res.http200({
            leadForm
        });
    }))

    router.post('/create-leads-form', validation.bodyCheck, asyncMiddleware(async (req, res, next) => {

        if (req.body.leadsForm.leadsFields.findIndex(element => element.name === "email") < 0 && req.body.leadsForm.leadsFields.findIndex(element => element.name === "phoneNumber") < 0) return res.http400('Please select at least one item (Email or Phone Number).');

        if (!req.body.leadsForm.name) return res.http400('Please enter leads form name.');

        req.body.leadsForm.user = req.user._id;
        req.body.leadsForm.type = "custom";

        if (req.body.leadsForm._id) {
            delete req.body.leadsForm._id;
            delete req.body.leadsForm.createdAt;
            delete req.body.leadsForm.updatedAt;
        }

        let leadsForm = await db.LeadsForms.create(req.body.leadsForm);

        console.log("reeadas", leadsForm);

        if (!leadsForm) return res.http400('Something went wrong. Please try again!!');

        res.http200({
            leadsForm,
            message: "Success"
        });
    }));

    router.post('/create-template-form', validation.bodyCheck, asyncMiddleware(async (req, res, next) => {

        if (!req.body.leadsForm) return res.http400('Lead Form Missing!!');

        req.body.leadsForm.user = req.user._id;
        req.body.leadsForm.type = 'template';

        delete req.body.leadsForm._id;
        delete req.body.leadsForm.createdAt;
        delete req.body.leadsForm.updatedAt;

        let leadsForm = await db.LeadsForms.create(req.body.leadsForm);

        console.log("reeadas", leadsForm);

        if (!leadsForm) return res.http400('Something went wrong. Please try again!!');

        res.http200({
            leadsForm,
            message: "Success"
        });
    }));

    router.put('/edit-lead-form/:leadId', validation.bodyCheck, asyncMiddleware(async (req, res, next) => {

        if (req.body.leadsForm.leadsFields.findIndex(element => element.name === "email") < 0 && req.body.leadsForm.leadsFields.findIndex(element => element.name === "phoneNumber") < 0) return res.http400('Please select at least one item (Email or Phone Number).');

        if (!req.body.leadsForm.name) return res.http400('Please enter leads form name.');

        let leadsForm = await db.LeadsForms.findOneAndUpdate({ _id: req.params.leadId }, req.body.leadsForm, { new: true });

        console.log("reeadas", leadsForm);

        if (!leadsForm) return res.http400('Something went wrong. Please try again!!');

        res.http200({
            leadsForm,
            message: "Success"
        });
    }))

    router.post('/submit-leads-form', validation.bodyCheck, asyncMiddleware(async (req, res, next) => {
        let leadForm = req.body;
        let { formSubmissionDetails, leadData, leadSourceInformation, formInformation } = leadForm;
        let endPointResponse;
        let leadHtmlBody = "";
        let leadHtmlSourceBody = "";

        for (var key of Object.keys(leadSourceInformation)) {
            leadHtmlSourceBody += `<strong>${key}:</strong> ${leadSourceInformation[key]} <br>`
        }

        for (var key of Object.keys(leadData)) {
            leadHtmlBody += `<strong>${key}:</strong> ${leadData[key]} <br>`
        }

        if (formSubmissionDetails.email) {
            mailer.sendLeadsDataEmail({
                formName: formInformation.formName,
                formDisplayName: formInformation.formDisplayName,
                leadData: leadHtmlBody,
                leadSourceInformation: leadHtmlSourceBody,
                email: formSubmissionDetails.email
            })
        }

        if (formSubmissionDetails.endPoint) {
            for (const key in leadSourceInformation) {
                leadData[key] = leadSourceInformation[key];
            }
            endPointResponse = await axios.post(`${formSubmissionDetails.endPoint}`, {
                leadData: JSON.stringify(leadData)
            }, {
                headers: {
                    "Content-Type": "application/json",
                    "Content-Length": leadData.length,
                }
            });
        }

        res.http200({
            leadForm,
            leadData,
            message: "Submitted"
        });
    }))
}