const express = require('express');
const cors = require('cors');
const companyRoutes =  require('./routes/company.routes');
const authRoutes = require("./routes/auth.routes");
const employeeRoutes = require('./routes/employee.routes');
const attendanceRoutes = require('./routes/attendance.routes');
const userRoutes = require('./routes/user.routes');
const leaveRoutes = require('./routes/leave.routes');
const dashboardRoutes = require('./routes/dashboard.routes');
const auditRoutes = require('./routes/audit.routes');
const subscriptionRoutes = require('./routes/subscription.routes');

const app = express();
const API_PREFIX = process.env.API_PREFIX || '/api/v1';

// Parse incoming JSON request bodies
app.use(express.json());

// Enable Cross-Origin Resource Sharing for frontend requests
app.use(cors());

app.use(`${API_PREFIX}/attendance`, attendanceRoutes);
app.use(`${API_PREFIX}/users`, userRoutes);
app.use(`${API_PREFIX}/leaves`, leaveRoutes);
app.use(`${API_PREFIX}/dashboard`, dashboardRoutes);
app.use(`${API_PREFIX}/audit-logs`, auditRoutes);
app.use(`${API_PREFIX}/subscriptions`, subscriptionRoutes);

/**
 * Health check endpoint to verify that the API server is running.
 */
app.get(['/health', `${API_PREFIX}/health`], (req, res) => {
  res.status(200).json({
    status: 'ok',
    service: 'WorkSphere API',
    timestamp: new Date().toISOString(),
  });
});

app.use(`${API_PREFIX}/companies`, companyRoutes);
app.use(`${API_PREFIX}/auth`, authRoutes);
app.use(`${API_PREFIX}/employees`, employeeRoutes);

module.exports = app;
