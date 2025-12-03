import express from 'express';
const appointmentRouter = express.Router();


appointmentRouter.post('/register', (req, res) => {
    res.send('Register route');
});

appointmentRouter.get('/profile', (req, res) => {
    res.send('Profile route');
});

export default appointmentRouter;
