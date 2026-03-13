import cors from 'cors';
import express from 'express';
import { ApiUsageController } from './controllers/apiUsage.controller';
import { DashboardController } from './controllers/dashboard.controller';
import { LeadController } from './controllers/lead.controller';
import { SearchController } from './controllers/search.controller';
import { errorMiddleware } from './middlewares/error.middleware';

const app = express();

app.use(cors());
app.use(express.json());

const searchController = new SearchController();
const leadController = new LeadController();
const dashboardController = new DashboardController();
const apiUsageController = new ApiUsageController();

app.post('/api/search', searchController.handleProspect);

app.get('/api/leads', leadController.list);
app.get('/api/leads/:id', leadController.getById);
app.patch('/api/leads/:id/status', leadController.changeStatus);
app.patch('/api/leads/:id/notes', leadController.changeNotes);

app.get('/api/dashboard', dashboardController.getStats);
app.get('/api/costs', apiUsageController.getCostReport);

app.use(errorMiddleware);

export { app };
