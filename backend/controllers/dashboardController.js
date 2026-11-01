const Patient = require('../models/Patient');
const Doctor = require('../models/Doctor');
const Appointment = require('../models/Appointment');
const { getCache, setCache } = require('../config/redis');

// GET /api/dashboard
const getDashboardStats = async (req, res, next) => {
  try {
    // Try to get from Redis cache first (cache-aside strategy)
    const cached = await getCache('dashboard_stats');
    if (cached) {
      return res.json({ ...cached, fromCache: true });
    }

    // MongoDB aggregation pipeline — counts and grouped stats
    const [patientStats] = await Patient.aggregate([
      {
        $group: {
          _id: null,
          totalPatients: { $sum: 1 },
          admittedPatients: {
            $sum: { $cond: [{ $eq: ['$isAdmitted', true] }, 1, 0] },
          },
        },
      },
    ]);

    const [appointmentStats] = await Appointment.aggregate([
      {
        $group: {
          _id: null,
          totalAppointments: { $sum: 1 },
          pendingAppointments: {
            $sum: { $cond: [{ $eq: ['$status', 'pending'] }, 1, 0] },
          },
          confirmedAppointments: {
            $sum: { $cond: [{ $eq: ['$status', 'confirmed'] }, 1, 0] },
          },
          completedAppointments: {
            $sum: { $cond: [{ $eq: ['$status', 'completed'] }, 1, 0] },
          },
        },
      },
    ]);

    const totalDoctors = await Doctor.countDocuments();

    // Gender distribution aggregation
    const genderDistribution = await Patient.aggregate([
      { $group: { _id: '$gender', count: { $sum: 1 } } },
    ]);

    const stats = {
      totalPatients: patientStats?.totalPatients || 0,
      admittedPatients: patientStats?.admittedPatients || 0,
      totalDoctors,
      totalAppointments: appointmentStats?.totalAppointments || 0,
      pendingAppointments: appointmentStats?.pendingAppointments || 0,
      confirmedAppointments: appointmentStats?.confirmedAppointments || 0,
      completedAppointments: appointmentStats?.completedAppointments || 0,
      genderDistribution,
    };

    // Cache the result for 60 seconds
    await setCache('dashboard_stats', stats, 60);

    res.json(stats);
  } catch (error) {
    next(error);
  }
};

module.exports = { getDashboardStats };
