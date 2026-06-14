import express, { Application } from 'express';
import cors from 'cors';
import routes from './routes';

const app: Application = express();

// Standard middleware configuration
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Register routes
app.use('/', routes);

export default app;
