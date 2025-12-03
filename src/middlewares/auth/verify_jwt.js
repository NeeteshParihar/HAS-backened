
import { verifyToken } from "../../utils/Encryption/tokens.js";

export const verifyJWT = (req, res, next) => {

    try {
        const token = req.cookies.accessToken;
        if (!token) {
            return res.status(401).json({ success: false, message: "No token provided" });
        }

        const decoded = verifyToken(token);
        req.user = { userId: decoded.userId, role: decoded.role }
        next();

    } catch (error) {
        console.error("Error verifying token:", error);
        return res.status(403).json({ success: false, message: "Invalid token" });
    }
};
