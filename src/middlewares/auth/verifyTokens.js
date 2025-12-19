
import { verifyToken } from "../../utils/hashing/tokens.js";
import RefreshToken from "../../shcemas/refreshTokens.js";
import { hashToken } from "../../utils/hashing/tokens.js";

const verfiyAccessToken = (req, res, next) => {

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
        res.status(401).json({ success: false, message: "Invalid token" });
    }
};

const verifyRefreshToken = async (req, res, next)=>{

    try{
        const refreshToken = req.cookies?.refreshToken;

        if(!refreshToken) return res.status(401).json({
            success: false,
            message: "No refresh token provided"
        })

        let payload;
        try{
            payload = verifyToken(refreshToken);
        }catch(err){
            return res.status(401).json({
                success: false,
                message: "Invalid refresh token"
            })
        }
        
        const hashedToken = hashToken(refreshToken);
        const doc = await RefreshToken.findOne({
            token: hashedToken
        }).populate("user");

        console.log("printing document");
        console.log(doc);


        if(!doc || doc.revokedAt || doc.replacedBy){
            return res.status(401).json({
                success: false,
                message: "Invalid refresh token"
            })
        }
        
        req.doc = doc;
        next();    

    }catch(err){
        console.log(err);
        res.status(500).json({
            success: false,
            message: "Internal server error"
        })
    }
}

export { verfiyAccessToken, verifyRefreshToken };

