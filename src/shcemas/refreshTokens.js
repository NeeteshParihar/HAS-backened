

import { Schema, model } from "mongoose";


const refreshTokenSchema = new Schema({
    token: {
        type: String,
        required: true,
        unique: true,
    },
    user: { 
        type: Schema.Types.ObjectId,
        ref: 'User',
        required: true,
        index: true
    },
    jti: {
        type: String,
        required: true,
        unique: true,
    },
    expiresAt: {
        type: Date,
        required: true,
    },
    revokedAt: {
        type: Date,
        default: null
    },
    replacedBy: {
        type: String,
        default: null
    },
    ip: {
        type: String,
    },
    userAgent: String,
}, { timestamps: true });

const RefreshToken = model('RefreshToken', refreshTokenSchema);

export default RefreshToken;