
import express from 'express';
import { registerUser, getProfile, login, logout, searchDoctors, getDoctorProfile, handleRefreshToken } from '../controllers/auth_controllers.js';
import { verfiyAccessToken, verifyRefreshToken } from '../middlewares/auth/verifyTokens.js';



const authRouter = express.Router();

authRouter.post('/register', registerUser);
authRouter.get('/profile', verfiyAccessToken, getProfile);
authRouter.post('/login', login);
authRouter.post('/refresh/logout', logout);
authRouter.get('/search-doctors', verfiyAccessToken, searchDoctors);
authRouter.get('/getDoctor/:id', verfiyAccessToken, getDoctorProfile);
authRouter.post('/refresh/refresh-token', verifyRefreshToken,handleRefreshToken );



export default authRouter;

