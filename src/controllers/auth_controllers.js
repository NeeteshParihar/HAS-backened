
import User from "../shcemas/user_model.js";
import { hashPassword, comparePassword } from "../utils/Hashing/hashcode.js";
import { generateToken } from "../utils/Encryption/tokens.js";


export const registerUser = async (req, res) => {
    try {
        const { username, password, role } = req.body;

        const hashedPassword = await hashPassword(password);

        const newUser = new User({ username, password: hashedPassword, role });
        await newUser.save();

        const accessToken = generateToken({ userId: newUser._id, role: newUser.role });
        res.cookie("accessToken", accessToken, { httpOnly: true });

        res.status(201).json({ success: true, message: "User registered successfully" });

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

        if(!user){
            return res.status(404).json({ success: false, message: "User not found" });
        }
        const isMatch = await comparePassword(password, user.password);

        if(!isMatch){
            return res.status(401).json({ success: false, message: "Invalid credentials" });
        }

        const accessToken = generateToken({ userId: user._id, role: user.role });
        res.cookie("accessToken", accessToken, { httpOnly: true });

        res.status(200).json({ success: true, message: "Login successful" });


    } catch (err) {

        console.log("Got an error inside the controllers/auth_controllers.js/login")
        console.log(err);
        res.status(500).json({ success: false, message: "Server error" });    
    }
};

export const logout = async (req, res)=>{

    try{
        res.clearCookie("accessToken");
        res.status(200).json({ success: true, message: "Logout successful" });
    }catch(err){
        
    }

}
