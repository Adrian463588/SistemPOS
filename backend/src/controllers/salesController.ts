import { Request, Response } from 'express';
import { SalesService } from '../services/salesService';

function getFilters(req: Request) {
  return {
    startDate: (req.query.startDate as string) || '2026-06-01',
    endDate: (req.query.endDate as string) || '2026-06-19',
    regionalId: (req.query.regionalId as string) || 'all',
    branchId: (req.query.branchId as string) || 'all'
  };
}

export class SalesController {
  static async getKPIs(req: Request, res: Response) {
    try {
      const filters = getFilters(req);
      const user = req.user!;
      const kpis = await SalesService.getDashboardKPIs(filters, user);
      return res.json(kpis);
    } catch (error: any) {
      return res.status(500).json({ error: error.message });
    }
  }

  static async getRegionalContributions(req: Request, res: Response) {
    try {
      const filters = getFilters(req);
      const user = req.user!;
      const contributions = await SalesService.getRegionalContributions(filters, user);
      return res.json(contributions);
    } catch (error: any) {
      return res.status(500).json({ error: error.message });
    }
  }

  static async getBranchContributions(req: Request, res: Response) {
    try {
      const filters = getFilters(req);
      const user = req.user!;
      const contributions = await SalesService.getBranchContributions(filters, user);
      return res.json(contributions);
    } catch (error: any) {
      return res.status(500).json({ error: error.message });
    }
  }

  static async getBranchPerformance(req: Request, res: Response) {
    try {
      const filters = getFilters(req);
      const user = req.user!;
      const matrix = await SalesService.getBranchPerformanceMatrix(filters, user);
      return res.json(matrix);
    } catch (error: any) {
      return res.status(500).json({ error: error.message });
    }
  }

  static async getStoreMaturity(req: Request, res: Response) {
    try {
      const filters = getFilters(req);
      const user = req.user!;
      const analytics = await SalesService.getStoreMaturityAnalytics(filters, user);
      return res.json(analytics);
    } catch (error: any) {
      return res.status(500).json({ error: error.message });
    }
  }

  static async getSalesTrend(req: Request, res: Response) {
    try {
      const filters = getFilters(req);
      const user = req.user!;
      
      // Determine trend period
      const dateDiffMs = new Date(filters.endDate).getTime() - new Date(filters.startDate).getTime();
      const dateDiffDays = dateDiffMs / (1000 * 60 * 60 * 24);
      const trendPeriod = dateDiffDays <= 60 ? 'MTD' : 'YTD';

      const trend = await SalesService.getSalesTrend(filters, user, trendPeriod);
      return res.json({ trend, period: trendPeriod });
    } catch (error: any) {
      return res.status(500).json({ error: error.message });
    }
  }

  static async getHourlySales(req: Request, res: Response) {
    try {
      const branchId = (req.query.branchId as string) || 'BR-001';
      const dateStr = (req.query.date as string) || '2026-06-19';
      
      const hourly = await SalesService.getHourlySales(branchId, dateStr);
      return res.json(hourly);
    } catch (error: any) {
      return res.status(500).json({ error: error.message });
    }
  }
}
