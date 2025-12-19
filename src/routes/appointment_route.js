import express from 'express';
import { verfiyAccessToken } from '../middlewares/auth/verifyTokens.js';
import { bookAppointment, cancelAppointment, getAppointment, getAllAppointments} from '../controllers/apointment_controllers.js';


const appointmentRouter = express.Router();

appointmentRouter.post('/book',verfiyAccessToken, bookAppointment);
appointmentRouter.patch('/cancel/:id', verfiyAccessToken, cancelAppointment);
appointmentRouter.get('/get/:id', verfiyAccessToken, getAppointment);
appointmentRouter.get('/all', verfiyAccessToken, getAllAppointments );


export default appointmentRouter;
