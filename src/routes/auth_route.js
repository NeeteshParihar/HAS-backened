
import express from 'express';
import { registerUser, getProfile , login} from '../controllers/auth_controllers.js';
import { verifyJWT } from '../middlewares/auth/verify_jwt.js';


const authRouter = express.Router();

authRouter.post('/register', registerUser);
authRouter.get('/profile', verifyJWT,  getProfile);
authRouter.post('/login', login);

export default authRouter;

