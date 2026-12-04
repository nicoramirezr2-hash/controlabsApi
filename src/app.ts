import express, { Request, Response } from 'express';
import cors from 'cors';
import { requestLogger } from './middlewares/logger.middleware';
import { globalErrorHandler } from './middlewares/errorHandler.middleware';
import loanRoutes from './routers/loan.routes';
import environmentRoutes from './routers/environment.routes';
import userRoutes from './routers/user.routes';
import assetRoutes from './routers/asset.routes';
import authRoutes from './routers/auth.routes';
import incidentRoutes from './routers/incident.routes';
import dashboardRoutes from './routers/dashboard.routes';

const app = express();


app.use(cors()); 
app.use(express.json()); 
app.use(requestLogger); 
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/loans', loanRoutes); 
app.use('/api/v1/environments', environmentRoutes); 
app.use('/api/v1/users', userRoutes);
app.use('/api/v1/assets', assetRoutes);
app.use('/api/v1/incidents', incidentRoutes);
app.use('/api/v1/dashboard', dashboardRoutes);

app.get('/api/v1/health', (req: Request, res: Response) => {
  res.status(200).json({
    status: 'success',
    message: 'ControlLabs API operando correctamente',
    timestamp: new Date().toISOString()
  });
});

if (process.env.NODE_ENV !== 'production') {
  app.get('/__test/error', (_req, _res, next) => {
    next(new Error('Error de prueba intencional.'));
  });
}

app.use((_req, res) => { 
  res.status(404).json({ success: false, error: 'Ruta no encontrada.' }); 
}); 

app.use(globalErrorHandler);

export default app;
