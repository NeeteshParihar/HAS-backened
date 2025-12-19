
import User from "../shcemas/user_model.js";
import { hashPassword, comparePassword } from "../utils/Hashing/hashcode.js";
import { generateToken } from "../utils/Encryption/tokens.js";
import mongoose from "mongoose";
import { signAccessToken, signRefreshToken, createJti, persistRefreshToken, setRefreshCookie, rotateRefreshToken, revokeRefreshToken } from "../utils/hashing/tokens.js";


export const registerUser = async (req, res) => {
    try {
        const { username, password, role } = req.body;

        const hashedPassword = await hashPassword(password);

        const newUser = new User({ username, password: hashedPassword, role });
        await newUser.save();

        const accessToken = signAccessToken(newUser);
        const jti = createJti();
        const refreshToken = signRefreshToken(newUser, jti);

        await persistRefreshToken({
            user: newUser,
            refreshToken,
            jti,
            ip: req.ip,
            userAgent: req.headers["user-agent"]
        })

        setRefreshCookie(res, refreshToken);
        res.cookie("accessToken", accessToken, { httpOnly: true});
        res.status(201).json({
            success: true,
            message: "User registered successfully",           
            user: { username: newUser.username, email: newUser.email, role: newUser.role, name: newUser.name }
        })

    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: "Server error" });
    }
};

export const getProfile = async (req, res) => {
    try {
        const { userId } = req.user;
        const user = await User.findById(userId).select("username email role name");
        res.status(200).json({ success: true, user });

    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: "Server error" });
    }
};

export const login = async (req, res) => {    

    try { 

        const { username, password } = req.body;
        const user = await User.findOne({ username });

        if (!user) {
            return res.status(404).json({ success: false, message: "User not found" });
        }
        const isMatch = await comparePassword(password, user.password);

        if (!isMatch) {
            return res.status(401).json({ success: false, message: "Invalid credentials" });
        }

        
        
        const accessToken = signAccessToken(user);
        const jti = createJti();
        const refreshToken = signRefreshToken(user, jti);

        await persistRefreshToken({
            user,
            refreshToken,
            jti,
            ip: req.ip,
            userAgent: req.headers["user-agent"]
        })


        setRefreshCookie(res, refreshToken);
        res.cookie("accessToken", accessToken, { httpOnly: true});
        res.status(201).json({
            success: true,
            message: "User registered successfully",
            user: { username: user.username, email: user.email, role: user.role, name: user.name }
        })
    } catch (err) {

        console.log("Got an error inside the controllers/auth_controllers.js/login")
        console.log(err);
        res.status(500).json({ success: false, message: "Server error" });
    }
};

export const logout = async (req, res) => {

    try {

        // block access token
        const accessToken = req.cookies?.accessToken;
        const refreshToken = req.cookies?.refreshToken;

       

        if(accessToken){
            res.clearCookie("accessToken");
        }

        if(refreshToken){
            await revokeRefreshToken(refreshToken);
            res.clearCookie("refreshToken", { path: "/auth/refresh" });
        }

      


        res.status(200).json({ success: true, message: "Logged out successfully" });
              
    } catch (err) {
        console.log(err.message);
         res.status(500).json({ success: false, message: "Server error" });
        
    }

}

export const handleRefreshToken = async(req, res)=>{

    try{
        
        // refresh token is valid and not revoked yet: handled by the middleware 
        const refreshToken =  await rotateRefreshToken({
            doc: req.doc,
            ip: req.ip,
            userAgent: req.headers["user-agent"]
        })

        setRefreshCookie(res, refreshToken);
        const accessToken = signAccessToken(req.doc.user);
        res.cookie("accessToken", accessToken , { httpOnly: true});

        res.status(200).json({
            success: true,
            message: "accessToken signed!"
        });     

    }catch(err){
        res.status(500).json({
            success: false,
            message: "Internal server error"
        })
    }
}

export const searchDoctors = async (req, res) => {
    try {
        const { username, page = 1, limit = 10 } = req.query;

        if (!username) {
            return res.status(400).json({ success: false, message: "Username query parameter is required" });
        }

        const pageNum = parseInt(page, 10);
        const limitNum = parseInt(limit, 10);

        const skip = (pageNum - 1) * limitNum;


        const searchPattern = new RegExp(username, "i");



        const doctors = await User.find({
            username: searchPattern,
            role: 'doctor'
        })
            .skip(skip)
            .limit(10)
            .select("username name email role"); // Specify which fields to return

        const doctorsCount = await User.countDocuments({
            username: searchPattern,
            role: 'doctor'
        });

        res.status(200).json({
            success: true, doctors, pagination: {
                currentPage: pageNum,
                totalPages: Math.ceil(doctorsCount / limitNum),
                totalDoctors: doctorsCount
            }
        });

    } catch (error) {
        console.error("Error searching for doctors:", error);
        res.status(500).json({ success: false, message: "Server error" });
    }
};

export const getDoctorProfile = async (req, res) => {
    try {

        const { id } = req.params;

        //  before making request varify if the id is the correct mongoid or the same type as it was in shcema

        const isValidObjectId = mongoose.Types.ObjectId.isValid(id);

        if (!isValidObjectId)
            return res.status(400).json({
                success: false,
                message: "Invalid id"
            })

        const doctor = await User.findById(id).select("username name email role");

        if (!doctor || doctor.role !== 'doctor') return res.status(404).json({
            success: false,
            message: "Doctor not found"
        })

        res.status(200).json({
            success: true,
            doctor
        })

    } catch (err) {

        res.status(500).json({
            success: false,
            message: err.message
        })

    }
}

