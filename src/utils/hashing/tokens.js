import jwt from 'jsonwebtoken';
import crypto from 'crypto';
import RefreshToken from '../../shcemas/refreshTokens.js';


const Access_ttl = '15m';
const Refresh_ttl_inSec =  60 * 60 * 24 * 7; // refresh token can be used to invoke the access Token upto 7 days, and we will use it only once 

// learn more about implemention at freeCode_camp

// we did'nt use the bcrypt here for hashing for some reasongs
//1. bcrypt takes times to generate salt and then hashes it, the salt is nessecarry to make sure even after same password we stores different hashCodes
// but in case of jwt, the iat is used to make sure jwt will be unique and we don't need to generate a random salt and the do time consuming hashing got it buddy!


const hashToken = (token) => {

    const hashCode = crypto.createHash('sha256').update(token).digest('hex');
    return hashCode;
}

// write it inside try catch block 
const verifyToken = (token)=>{
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    return payload;
}

const signAccessToken = (user) => {

    const payload = { userId: user._id.toString(), role: user.role };
    const acessToken = jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: Access_ttl });
    return acessToken;
}

const signRefreshToken = (user, jti) => {
    const payload = { userId: user._id.toString(), role: user.role };
    const refreshToken = jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: Refresh_ttl_inSec, jwtid: jti }); // this route path will be used for /auth/refresh/logout and /auth/refresh/refresh-token 
    return refreshToken;
}

const createJti = () => {
    const jti = crypto.randomBytes(16).toString('hex');
    return jti;
}


const persistRefreshToken = async ({ user, refreshToken, jti, ip, userAgent }) => {

    const hashedToken = hashToken(refreshToken);
    await RefreshToken.create({
        token: hashedToken,
        user: user._id,
        jti,
        expiresAt: new Date(Date.now() + Refresh_ttl_inSec * 1000),
        ip,
        userAgent,
    });
}


const rotateRefreshToken = async ({ doc, ip, userAgent }) => {

    // revoke the old refreshToken
    const jti = createJti();
    doc.revokedAt = new Date();
    doc.replacedBy = jti;
    doc.save();

    // issue new refreshToken
    const refreshToken = signRefreshToken(doc.user, jti);
    await persistRefreshToken({
        user: doc.user,
        refreshToken,
        jti,
        ip: ip,
        userAgent: userAgent,
    })

    return refreshToken;
}

const revokeRefreshToken = async (refreshToken) => {
    const hashedToken = hashToken(refreshToken);
    const doc = await RefreshToken.findOne({ token: hashedToken });
    doc.revokedAt = new Date();
    await doc.save();
}

const setRefreshCookie = (res, refreshToken) => {

    res.cookie('refreshToken', refreshToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'strict',
        path: "/auth/refresh",
        maxAge: Refresh_ttl_inSec * 1000
    });
}

export {
    hashToken,
    signAccessToken,
    signRefreshToken,
    createJti,
    persistRefreshToken,
    rotateRefreshToken, 
    setRefreshCookie,
    revokeRefreshToken,
    verifyToken
};