
import bcrypt from 'bcrypt';
import dotenv from 'dotenv';

dotenv.config({ path: './config.env'  });

const SALT_ROUNDS = parseInt(process.env.SALT_ROUNDS); 

export const hashPassword = async (password) => {
    try {
        const salt = await bcrypt.genSalt(SALT_ROUNDS);
        const hashedPassword = await bcrypt.hash(password, salt);
        return hashedPassword;
    } catch (error) {
        console.error("Error hashing password:", error);
        throw new Error("Password hashing failed");
    }
};

export const comparePassword = async (password, hashedPassword) => {
    try {
        const isMatch = await bcrypt.compare(password, hashedPassword);
        return isMatch;
    } catch (error) {
        console.error("Error comparing password:", error);
        throw new Error("Password comparison failed");
    }
};
