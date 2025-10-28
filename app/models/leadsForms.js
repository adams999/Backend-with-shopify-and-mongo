'use strict';

var mongoose = require('mongoose');
var mongoose_delete = require('mongoose-delete');
var LeadsFormModel = function () {

    var leadsFromSchema = mongoose.Schema({
        name: { type: String, required: [true, 'Name is required!!'] },
        displayName: { type: String, required: [true, 'Display name is required!!'] },
        description: { type: String, default: "" },
        leadsFields: [{
            label: { type: String, required: [true, 'Label is required!!'] },
            name: { type: String },
            validation: {
                isRequired: { type: Boolean, default: true },
                regex: { type: String, default: "" }
            },
            isCustom: { type: Boolean, default: false }
        }],
        formSubmissionDetails: {
            email: { type: String },
            endPoint: { type: String },
        },
        formSubmissionModal: {
            title: { type: String },
            description: { type: String },
        },
        user: { type: mongoose.Schema.Types.ObjectId, ref: 'Users' },
        description: { type: String },
        type: { type: String, enum: ['custom', 'template'] },
        isActive: { type: Boolean, default: true },
        createdAt: { type: Date, default: Date.now },
        updatedAt: { type: Date, default: Date.now },
    }, { collection: 'LeadsForm', toObject: { virtuals: true }, toJSON: { virtuals: true }, id: false });


    leadsFromSchema.plugin(mongoose_delete);

    return mongoose.model('LeadsForm', leadsFromSchema);
};


module.exports = new LeadsFormModel();
