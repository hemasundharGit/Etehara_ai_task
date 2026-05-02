const cors = require('cors');
const express = require('express');
const helmet = require('helmet');
require('dotenv').config();

const authRoutes = require('./routes/authRoutes');
const projectRoutes = require('./routes/projectRoutes');
const taskRoutes = require('./routes/taskRoutes');
const userRoutes = require('./routes/userRoutes');

const app = express();

const allowedOrigin = process.env.FRONTEND_URL || 'http://localhost:5173';

app.use(helmet());
app.use(
  cors({
    origin: allowedOrigin === '*' ? true : allowedOrigin,
    credentials: true
  })
);
app.use(express.json({ limit: '1mb' }));

app.get('/health', (req, res) => {
  res.json({ status: 'ok', service: 'team-task-manager-api' });
});

app.use('/api/auth', authRoutes);
app.use('/api/projects', projectRoutes);
app.use('/api/tasks', taskRoutes);
app.use('/api/users', userRoutes);

app.use((req, res) => {
  res.status(404).json({ message: 'Route not found.' });
});

app.use((error, req, res, next) => {
  console.error(error);

  if (error.name === 'SequelizeUniqueConstraintError') {
    return res.status(409).json({ message: 'A record with these details already exists.' });
  }

  if (error.name === 'SequelizeValidationError') {
    return res.status(422).json({
      message: 'Validation failed.',
      errors: error.errors.map((item) => ({ field: item.path, message: item.message }))
    });
  }

  return res.status(error.status || 500).json({
    message: error.message || 'Internal server error.'
  });
});

module.exports = app;
