import 'dotenv/config'; // Load environment variables from .env file
import express, { type Request, type Response } from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import morgan from 'morgan'; // Import morgan for logging
import cardsRouter from './routes/cards.ts';
import usersRouter from './routes/users.ts';
import authRouter from './routes/auth.ts';

const app = express();

// Middleware setup
const isProd = process.env.NODE_ENV === 'production';

// CORS whitelist via env var CORS_ORIGINS (comma-separated). If no Origin header (server-to-server, tests), allow.
const corsOrigins = (process.env.CORS_ORIGINS || "http://localhost:3000,http://127.0.0.1:3000").split(',').map(o => o.trim());
app.use(cors({
  origin: (origin, callback) => {
    if (!origin) return callback(null, true);
    if (corsOrigins.includes(origin)) return callback(null, true);
    return callback(new Error('Not allowed by CORS'));
  },
  credentials: true,
}));
app.use(express.json());

// Security and performance (enabled primarily in production)
if (isProd) {
  // Dynamically import prod-only middleware so tests/dev don't need the packages installed
  (async () => {
    const [{ default: helmet }, { default: compression }, { default: rateLimit }] = await Promise.all([
      import('helmet'),
      import('compression'),
      import('express-rate-limit'),
    ]);
    app.use(helmet());
    app.use(compression());
    app.use(rateLimit({ windowMs: 15 * 60 * 1000, max: 1000, standardHeaders: true, legacyHeaders: false }));
  })().catch(err => {
    console.error('Failed to initialize production middleware:', err);
  });
}

// Request logger
app.use(morgan(isProd ? 'combined' : 'dev'));

// Route setup
app.use("/users", usersRouter);
app.use("/cards", cardsRouter);
app.use("/auth", authRouter);

// Health check endpoint for uptime/monitoring
app.get('/health', (_req: Request, res: Response) => {
  res.status(200).json({ status: 'ok' });
});

// Global Error Handling Middleware
app.use((err: Error, req: Request, res: Response, next: Function) => {
  console.error(err.stack); // Log the error stack for debugging
  res.status(500).json({ message: "Something went wrong!", error: err.message });
});

// Function to start the server and connect to DB
export const startServer = async () => {
  const port = process.env.PORT || 3000;
  const mongoURI = process.env.MONGO_URI;

  if (!mongoURI) {
    console.error("FATAL ERROR: MONGO_URI is not defined. Please set the MONGO_URI environment variable.");
    process.exit(1);
  }

  try {
    await mongoose.connect(mongoURI);
    console.log(`✅ Successfully connected to MongoDB database`);
    app.listen(port, () => {
      console.log(`⚡️[server]: Server is running at http://localhost:${port}`);
    });
  } catch (err) {
    console.error("Error connecting to MongoDB:", err);
    process.exit(1);
  }
};

// Note: server startup is handled in src/start.ts to avoid auto-start during tests.

export default app;
