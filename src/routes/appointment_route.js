import express from 'express';
import { verifyJWT } from '../middlewares/auth/verify_jwt.js';
import { bookAppointment, cancelAppointment, getAppointment, getAllAppointments} from '../controllers/apointment_controllers.js';


const appointmentRouter = express.Router();

appointmentRouter.post('/book',verifyJWT, bookAppointment);
appointmentRouter.patch('/cancel/:id', verifyJWT, cancelAppointment);
appointmentRouter.get('/get/:id', verifyJWT, getAppointment);
appointmentRouter.get('/all', verifyJWT, getAllAppointments );


export default appointmentRouter;
