import Appointment from "../shcemas/appointment_model.js";
import User from "../shcemas/user_model.js";

export const bookAppointment = async (req, res) => {
    try {

        const { doctorId, appointmentDate } = req.body;
        const patientId = req.user.userId; // Assuming patient ID is from the authenticated user

        // Check if doctor exists and has 'doctor' role
        const doctor = await User.findById(doctorId).select("role");
        if (!doctor || doctor.role !== 'doctor') {
            return res.status(404).json({ success: false, message: "Doctor not found or not a valid doctor" });
        }

        const newAppointment = new Appointment({
            doctor: doctorId,
            patient: patientId,
            appointmentDate,
        });

        await newAppointment.save();
        res.status(201).json({ success: true, message: "Appointment booked successfully", appointment: newAppointment });

    } catch (error) {
        console.error("Error booking appointment:", error);
        res.status(500).json({ success: false, message: "Server error" });
    }
};

export const cancelAppointment = async (req, res) => {
    try {

        const { id } = req.params; // Appointment ID
        const userId = req.user.userId; // User trying to cancel

        const appointment = await Appointment.findById(id);

        if (!appointment) {
            return res.status(404).json({ success: false, message: "Appointment not found" });
        }
        if (appointment.status !== 'scheduled') {
            return res.status(404).json({ success: false, message: "Appointment not found" });
        }

        // Only the patient who booked or the doctor involved can cancel
        if (appointment.patient.toString() !== userId && appointment.doctor.toString() !== userId) {
            return res.status(403).json({ success: false, message: "You are not authorized to cancel this appointment" });
        }


        appointment.status = 'cancelled';
        await appointment.save();
        res.status(200).json({ success: true, message: "Appointment cancelled successfully" });


    } catch (error) {

        console.log("got an error at controllers/apointment_controllers.js/cancelAppointment");

        res.status(500).json({
            success: false,
            message: "Server error"
        })
    }
}

export const getAppointment = async (req, res) => {

    try {

        const { id } = req.params; // Appointment ID
        const userId = req.user.userId;

        const appointment = await Appointment.findById(id);

        if (!appointment) {
            return res.status(404).json({ success: false, message: "Appointment not found" });
        }

        if (appointment.patient.toString() !== userId && appointment.doctor.toString() !== userId) {
            return res.status(403).json({ success: false, message: "You are not authorized" });
        }

        await appointment.populate([
            { path: "doctor", select: "name email role" },
            { path: "patient", select: "name email role" }
        ]);
        res.status(200).json({ success: true, appointment });

    } catch (err) {

        console.log("got an error at controllers/apointment_controllers.js/getAppointment");
        console.log(err);

        res.status(500).json({
            success: false,
            message: "Server error"
        })
    }
}

export const getAllAppointments = async (req, res) => {
    try {
        const { userId } = req.user;
        const { page = 1, limit = 10, status, date } = req.query;

        const pageNum = parseInt(page, 10);
        const limitNum = parseInt(limit, 10);
        const skip = (pageNum - 1) * limitNum;

        const query = {
            $or: [
                { patient: userId },
                { doctor: userId }
            ]
        };



        if (status && status !== 'all') {
            query.status = status;
        }else{
            query.status = { $in: ['scheduled', 'completed', 'cancelled']  }
        }

        console.log(query);

        console.log(date);


        // If a date is provided, filter by that day
        if (date && !isNaN(Date.parse(date))  ) {

            const startDate = new Date(date);
            startDate.setUTCHours(0, 0, 0, 0);

            const endDate = new Date(date);
            endDate.setUTCHours(23, 59, 59, 999);

            query.appointmentDate = {
                $gte: startDate,
                $lte: endDate
            };
        }

        const appointments = await Appointment.find(query)
            .sort({ appointmentDate: -1 }) // Sort by most recent appointment date
            .skip(skip)
            .limit(limitNum);

        const totalAppointments = await Appointment.countDocuments(query);

        res.status(200).json({
            success: true,
            appointments,
            pagination: {
                currentPage: pageNum,
                totalPages: Math.ceil(totalAppointments / limitNum),
                totalAppointments
            }
        });
    } catch (error) {
        console.error("Error getting all appointments:", error);
        res.status(500).json({ success: false, message: "Server error" });
    }
}

