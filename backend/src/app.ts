import express from 'express';
import cors from 'cors';
import { seedDatabase } from './models/databaseSeeder';
import { authMiddleware } from './middleware/authMiddleware';
import AuthController from './controllers/authController';
import { SalesController } from './controllers/salesController';
import TargetController from './controllers/targetController';
import { getDatabase } from './config/database';

const app = express();

app.use(cors());
app.use(express.json());

// Run database seed on startup
seedDatabase()
  .then(() => console.log('Database successfully initialized.'))
  .catch((err) => console.error('Database initialization failed:', err));

// --- API Routes ---

// 1. Auth routes
app.post('/api/auth/login', AuthController.login);

// 2. Sales analytics routes (Protected by JWT middleware)
app.get('/api/sales/kpis', authMiddleware, SalesController.getKPIs);
app.get('/api/sales/regional-contributions', authMiddleware, SalesController.getRegionalContributions);
app.get('/api/sales/branch-contributions', authMiddleware, SalesController.getBranchContributions);
app.get('/api/sales/branch-performance', authMiddleware, SalesController.getBranchPerformance);
app.get('/api/sales/store-maturity', authMiddleware, SalesController.getStoreMaturity);
app.get('/api/sales/trend', authMiddleware, SalesController.getSalesTrend);
app.get('/api/sales/hourly', authMiddleware, SalesController.getHourlySales);

// 3. Target config routes (Protected by JWT middleware)
app.get('/api/targets', authMiddleware, TargetController.getTargets);
app.put('/api/targets/:branchId', authMiddleware, TargetController.updateTargets);
app.post('/api/targets/bulk-upload', authMiddleware, TargetController.bulkUploadTargets);

// 4. Meta data routes for Filters (Protected by JWT middleware)
app.get('/api/meta/regionals', authMiddleware, async (req, res) => {
  try {
    const db = await getDatabase();
    let regionals = await db.all('SELECT * FROM Dim_Regional');
    
    // Apply RBAC filters
    if (req.user?.allowedRegionalId) {
      regionals = regionals.filter(r => r.Regional_ID === req.user?.allowedRegionalId);
    }
    
    return res.json(regionals);
  } catch (error: any) {
    return res.status(500).json({ error: error.message });
  }
});

app.get('/api/meta/branches', authMiddleware, async (req, res) => {
  try {
    const db = await getDatabase();
    let branches = await db.all('SELECT * FROM Dim_Branch');
    
    // Apply RBAC filters
    if (req.user?.allowedRegionalId) {
      branches = branches.filter(b => b.Regional_ID === req.user?.allowedRegionalId);
    }
    if (req.user?.allowedBranchId) {
      branches = branches.filter(b => b.Branch_ID === req.user?.allowedBranchId);
    }
    
    return res.json(branches);
  } catch (error: any) {
    return res.status(500).json({ error: error.message });
  }
});

export default app;
