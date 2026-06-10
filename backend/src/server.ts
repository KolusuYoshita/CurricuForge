import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import rateLimit from 'express-rate-limit';
import mongoSanitize from 'express-mongo-sanitize';
import cookieParser from 'cookie-parser';

import { config } from './config/config';
import { connectDB } from './config/database';
import errorHandler from './middleware/errorMiddleware';

import authRoutes from './routes/authRoutes';
import curriculumRoutes from './routes/curriculumRoutes';
import assessmentRoutes from './routes/assessmentRoutes';
import generatorRoutes from './routes/generatorRoutes';
import exportRoutes from './routes/exportRoutes';
import adminRoutes from './routes/adminRoutes';
import academicRoutes from './routes/academicRoutes';

const app = express();

// Security middleware
app.use(helmet({ crossOriginEmbedderPolicy: false }));
app.use(cors({
  origin: (origin, callback) => callback(null, true), // allow all in dev
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}));

// Rate limiting
const limiter = rateLimit({
  windowMs: config.rateLimit.windowMs,
  max: config.rateLimit.max,
  message: { success: false, message: 'Too many requests, please try again later.' },
});

const aiLimiter = rateLimit({
  windowMs: 120000,
  max: 20,
  message: { success: false, message: 'AI generation rate limit exceeded. Please wait.' },
});

app.use('/api/', limiter);
app.use('/api/curriculum/generate', aiLimiter);
app.use('/api/assessments/generate', aiLimiter);

// Body parsing
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
app.use(cookieParser());
app.use(mongoSanitize());

if (config.nodeEnv === 'development') app.use(morgan('dev'));

// Health check
app.get('/health', (_, res) => res.json({ status: 'ok', env: config.nodeEnv }));

// API routes
app.use('/api/auth', authRoutes);
app.use('/api/curriculum', curriculumRoutes);
app.use('/api/assessments', assessmentRoutes);
app.use('/api/generate', generatorRoutes);
app.use('/api/export', exportRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/academic', academicRoutes);

// 404
app.use('*', (_, res) => res.status(404).json({ success: false, message: 'Route not found' }));

// Error handler
app.use(errorHandler);

const start = async () => {
  await connectDB();
  app.listen(config.port, () => {
    console.log(`🚀 Server running on port ${config.port} [${config.nodeEnv}]`);
  });
};

start();

export default app;
