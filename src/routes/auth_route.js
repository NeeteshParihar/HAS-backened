
import express from 'express';
import { registerUser, getProfile , login, logout, searchDoctors, getDoctorProfile} from '../controllers/auth_controllers.js';
import { verifyJWT } from '../middlewares/auth/verify_jwt.js';


const authRouter = express.Router();

authRouter.post('/register', registerUser);
authRouter.get('/profile', verifyJWT,  getProfile);
authRouter.post('/login', login);
authRouter.post('/logout', logout);
authRouter.get('/search-doctors', verifyJWT, searchDoctors);
authRouter.get('/getDoctor/:id', verifyJWT, getDoctorProfile);



export default authRouter;

