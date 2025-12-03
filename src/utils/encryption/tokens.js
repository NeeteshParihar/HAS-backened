import JWT from 'jsonwebtoken';
import dotenv from 'dotenv';

dotenv.config({ path: './.env' });

const jwtSecret = process.env.JWT_SECRET;
const jwtTTL = process.env.JWT_TTL;

export const generateToken = (payload) => {
    return JWT.sign(payload, jwtSecret, { expiresIn: jwtTTL });
};

export const verifyToken = (token) => {
    return JWT.verify(token, jwtSecret);
};  