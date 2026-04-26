import mongoose from 'mongoose';

const GradeSchema = new mongoose.Schema({
    subject: String,
    firstSitting: String,
    secondSitting: String,
    thirdSitting: String,
    fourthSitting: String,
});

const ExamDetailSchema = new mongoose.Schema({
    sitting: Number,
    monthYear: String,
    indexNumber: String,
    examinationCenter: String,
    examBoard: String,
});

const EducationSchema = new mongoose.Schema({
    schools: [{
        name: String,
        location: String,
        from: String,
        to: String,
    }],
    modeOfApplication: String,
    examDetails: [ExamDetailSchema],
    coreGrades: [GradeSchema],
    electiveGrades: [GradeSchema],
});

const ApplicationSchema = new mongoose.Schema({
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },

    // Personal Details
    personalDetails: {
        surname: String,
        firstName: String,
        otherNames: String,
        dateOfBirth: Date,
        sex: { type: String, enum: ['Male', 'Female'] },
        nationality: String,
        placeOfBirth: String,
        hometown: String,
        region: String,
        physicallyChallenged: { type: String, enum: ['Yes', 'No'] },
        disabilityForm: String,
        gpsAddress: String,
        postalAddress: String,
        idType: String,
        idNumber: String,
        residentialAddress: String,
        phone: String,
        email: String,
    },

    // Parent/Guardian Details
    parentDetails: {
        name: String,
        digitalAddress: String,
        occupation: String,
        phone: String,
        email: String,
        relationship: String,
    },

    // Education Details
    education: EducationSchema,

    // Programme Choices
    programmeChoices: {
        firstChoice: String,
        secondChoice: String,
        thirdChoice: String,
    },

    // Employment (Optional)
    employment: [{
        institution: String,
        position: String,
        dates: String,
    }],

    // Additional Info
    financing: String,
    preferredStream: String,
    howDidYouHear: String,

    // Declaration & Status
    declaration: {
        signed: Boolean,
        signatureDate: Date,
        corroboratorName: String,
        corroboratorAddress: String,
        corroboratorPhone: String,
        corroboratorSignatureDate: Date,
    },

    applicationStatus: {
        type: String,
        enum: ['draft', 'submitted', 'under_review', 'approved', 'rejected'],
        default: 'draft',
    },

    applicationFeePaid: { type: Boolean, default: false },
    feeAmount: String,
    submittedAt: Date,
    updatedAt: Date,
}, { timestamps: true });

export const Application = mongoose.models.Application || mongoose.model('Application', ApplicationSchema);