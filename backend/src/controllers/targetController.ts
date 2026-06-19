import { Request, Response } from 'express';
import { getDatabase } from '../config/database';

export class TargetController {
  // Get all targets
  static async getTargets(req: Request, res: Response) {
    try {
      const db = await getDatabase();
      const targets = await db.all(`
        SELECT 
          Fact_Target.Branch_ID,
          Fact_Target.Date_Type,
          Fact_Target.Target_Amount
        FROM Fact_Target
      `);
      return res.json(targets);
    } catch (error: any) {
      return res.status(500).json({ error: error.message });
    }
  }

  // Update target configs for a branch (Upsert Weekday, Weekend, Holiday)
  static async updateTargets(req: Request, res: Response) {
    try {
      const { branchId } = req.params;
      const { weekday, weekend, holiday } = req.body;

      if (weekday === undefined || weekend === undefined || holiday === undefined) {
        return res.status(400).json({ error: 'Weekday, weekend, and holiday targets are all required.' });
      }

      const db = await getDatabase();
      
      await db.exec('BEGIN TRANSACTION;');

      try {
        await db.run('INSERT OR REPLACE INTO Fact_Target (Branch_ID, Date_Type, Target_Amount) VALUES (?, ?, ?)',
          [branchId, 'Weekday', weekday]);
        await db.run('INSERT OR REPLACE INTO Fact_Target (Branch_ID, Date_Type, Target_Amount) VALUES (?, ?, ?)',
          [branchId, 'Weekend', weekend]);
        await db.run('INSERT OR REPLACE INTO Fact_Target (Branch_ID, Date_Type, Target_Amount) VALUES (?, ?, ?)',
          [branchId, 'Holiday', holiday]);

        // Optional: Regenerate sales to keep achievement percentages consistent.
        // Let's do a realistic adjustment: we keep the actual sales but let the dashboard recalculate the achievement rate dynamically.
        // That is standard. No further updates needed!
        
        await db.exec('COMMIT;');
        return res.json({ message: `Targets updated successfully for branch ${branchId}` });
      } catch (err: any) {
        await db.exec('ROLLBACK;');
        throw err;
      }
    } catch (error: any) {
      return res.status(500).json({ error: error.message });
    }
  }

  // Simulated CSV Bulk Upload
  static async bulkUploadTargets(req: Request, res: Response) {
    try {
      const { filename } = req.body;
      if (!filename) {
        return res.status(400).json({ error: 'Filename is required.' });
      }

      // Simulate parsing and updates
      const db = await getDatabase();
      const branches = await db.all('SELECT Branch_ID FROM Dim_Branch');

      // Randomly select one branch to update as a demonstration of the file parsing
      const randomBranch = branches[Math.floor(Math.random() * branches.length)].Branch_ID;
      
      await db.exec('BEGIN TRANSACTION;');
      try {
        // Upsert modified targets
        await db.run('INSERT OR REPLACE INTO Fact_Target (Branch_ID, Date_Type, Target_Amount) VALUES (?, ?, ?)',
          [randomBranch, 'Weekday', 28000000]);
        await db.run('INSERT OR REPLACE INTO Fact_Target (Branch_ID, Date_Type, Target_Amount) VALUES (?, ?, ?)',
          [randomBranch, 'Weekend', 38000000]);
        await db.run('INSERT OR REPLACE INTO Fact_Target (Branch_ID, Date_Type, Target_Amount) VALUES (?, ?, ?)',
          [randomBranch, 'Holiday', 42000000]);

        await db.exec('COMMIT;');
        return res.json({ 
          message: `Upload successful: "${filename}" processed.`, 
          updatedRecordsCount: 3,
          updatedBranchId: randomBranch
        });
      } catch (err) {
        await db.exec('ROLLBACK;');
        throw err;
      }
    } catch (error: any) {
      return res.status(500).json({ error: error.message });
    }
  }
}
export default TargetController;
