import express, { Application } from 'express';
import cors from 'cors';
import routes from './routes';

const app: Application = express();

// CORS configuration for production and development
const allowedOrigins = [
  'http://localhost:5173',           // Frontend dev
  'http://localhost:3000',           // Local dev
  'https://clinic-automation-cy8c.vercel.app',  // Production frontend
  'https://clinic-automation-3.vercel.app',     // Current Vercel app
];

// Standard middleware configuration
app.use(cors({
  origin: (origin, callback) => {
    if (!origin || allowedOrigins.includes(origin) || origin.endsWith('.vercel.app')) {
      callback(null, true);
    } else {
      callback(new Error('Not allowed by CORS'));
    }
  },
  credentials: true
}));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Register routes
app.use('/', routes);

export default app;
