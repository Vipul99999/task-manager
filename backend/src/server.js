const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const dotenv = require('dotenv');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const mongoSanitize = require('express-mongo-sanitize');
const connectDB = require('./config/db');
const { notFound, errorHandler } = require('./middleware/errorHandler');
const { startSchedulers } = require('./jobs/scheduler');

dotenv.config();
const env = require('./config/env');
connectDB();
startSchedulers();

const app = express();
const origins = env.corsOrigin === '*' ? true : env.corsOrigin.split(',').map((s) => s.trim());
app.use(helmet({ contentSecurityPolicy: { directives: { defaultSrc: ["'self'"], scriptSrc: ["'self'"], objectSrc: ["'none'"] } } }));
app.use(cors({ origin: origins }));
app.use(express.json({ limit: '512kb' }));
app.use(mongoSanitize());
app.use(morgan('combined'));
app.use('/api/auth', rateLimit({ windowMs: 15 * 60 * 1000, max: 50 }));
app.use('/api', rateLimit({ windowMs: 60 * 1000, max: 300 }));

const mongoose = require('mongoose');
app.get('/api/health', (req, res) => {
  const dbReady = mongoose.connection.readyState === 1;
  res.status(dbReady ? 200 : 503).json({ ok: dbReady, ts: new Date().toISOString(), dbReady });
});
app.use('/api/v1/auth', require('./routes/authRoutes'));
app.use('/api/v1/projects', require('./routes/projectRoutes'));
app.use('/api/v1/tasks', require('./routes/taskRoutes'));
app.use('/api/v1/dashboard', require('./routes/dashboardRoutes'));
app.use('/api/v1/exports', require('./routes/exportRoutes'));
app.use('/api/v1', require('./routes/inviteRoutes'));
app.use('/api/v1/notifications', require('./routes/notificationRoutes'));

// Backward compatibility
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/projects', require('./routes/projectRoutes'));
app.use('/api/tasks', require('./routes/taskRoutes'));
app.use('/api/dashboard', require('./routes/dashboardRoutes'));
app.use('/api/exports', require('./routes/exportRoutes'));
app.use('/api', require('./routes/inviteRoutes'));
app.use('/api/notifications', require('./routes/notificationRoutes'));

app.use(notFound);
app.use(errorHandler);

app.listen(env.port, () => console.log(`Server running on port ${env.port}`));
module.exports = app;
