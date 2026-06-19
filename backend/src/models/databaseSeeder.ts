import { getDatabase } from '../config/database';
import bcrypt from 'bcryptjs';

// Helper to determine day types
function getDayInfo(dateString: string): { dayOfWeek: string; isWeekend: number; isHoliday: number } {
  const date = new Date(dateString);
  const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const dayOfWeek = days[date.getDay()];
  const isWeekend = (date.getDay() === 0 || date.getDay() === 6) ? 1 : 0;

  const monthDay = dateString.substring(5); // "MM-DD"
  const holidays = [
    '01-01', // New Year
    '05-01', // Labor Day
    '08-17', // Independence Day
    '12-25', // Christmas
    '03-25', // Nyepi
    '04-10', // Eid
  ];
  const isHoliday = holidays.includes(monthDay) ? 1 : 0;

  return { dayOfWeek, isWeekend, isHoliday };
}

// Generate calendar array
function generateCalendar(startDateStr: string, endDateStr: string) {
  const calendar = [];
  const start = new Date(startDateStr);
  const end = new Date(endDateStr);

  for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const dd = String(d.getDate()).padStart(2, '0');
    const dateStr = `${yyyy}-${mm}-${dd}`;

    const { dayOfWeek, isWeekend, isHoliday } = getDayInfo(dateStr);
    calendar.push({
      Date: dateStr,
      Day_of_Week: dayOfWeek,
      Is_Weekend: isWeekend,
      Is_Public_Holiday: isHoliday
    });
  }
  return calendar;
}

export async function seedDatabase() {
  const db = await getDatabase();

  // 1. Create tables if they don't exist
  await db.exec(`
    CREATE TABLE IF NOT EXISTS Dim_Regional (
      Regional_ID TEXT PRIMARY KEY,
      Regional_Name TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS Dim_Branch (
      Branch_ID TEXT PRIMARY KEY,
      Branch_Name TEXT NOT NULL,
      Regional_ID TEXT NOT NULL,
      Open_Date TEXT NOT NULL,
      Status TEXT NOT NULL,
      FOREIGN KEY(Regional_ID) REFERENCES Dim_Regional(Regional_ID)
    );

    CREATE TABLE IF NOT EXISTS Dim_Calendar (
      Date TEXT PRIMARY KEY,
      Day_of_Week TEXT NOT NULL,
      Is_Weekend INTEGER NOT NULL,
      Is_Public_Holiday INTEGER NOT NULL
    );

    CREATE TABLE IF NOT EXISTS Fact_Target (
      Branch_ID TEXT NOT NULL,
      Date_Type TEXT NOT NULL,
      Target_Amount INTEGER NOT NULL,
      PRIMARY KEY(Branch_ID, Date_Type),
      FOREIGN KEY(Branch_ID) REFERENCES Dim_Branch(Branch_ID)
    );

    CREATE TABLE IF NOT EXISTS Fact_Sales (
      Transaction_ID TEXT PRIMARY KEY,
      Branch_ID TEXT NOT NULL,
      Date TEXT NOT NULL,
      Total_Amount INTEGER NOT NULL,
      FOREIGN KEY(Branch_ID) REFERENCES Dim_Branch(Branch_ID),
      FOREIGN KEY(Date) REFERENCES Dim_Calendar(Date)
    );

    CREATE TABLE IF NOT EXISTS Users (
      Username TEXT PRIMARY KEY,
      PasswordHash TEXT NOT NULL,
      Name TEXT NOT NULL,
      Title TEXT NOT NULL,
      Role TEXT NOT NULL,
      AllowedRegionalID TEXT,
      AllowedBranchID TEXT
    );
  `);

  // Check if already seeded
  const userCheck = await db.get('SELECT COUNT(*) as count FROM Users');
  if (userCheck && userCheck.count > 0) {
    console.log('Database already seeded. Skipping seeder...');
    return;
  }

  console.log('Seeding SQLite database...');

  // Start Transaction
  await db.exec('BEGIN TRANSACTION;');

  try {
    // Seed Regionals
    const regionals = [
      { id: 'REG-01', name: 'Jabodetabek' },
      { id: 'REG-02', name: 'Jawa Barat' },
      { id: 'REG-03', name: 'Jawa Timur' }
    ];
    for (const r of regionals) {
      await db.run('INSERT INTO Dim_Regional (Regional_ID, Regional_Name) VALUES (?, ?)', [r.id, r.name]);
    }

    // Seed Branches
    const branches = [
      { id: 'BR-001', name: 'JKT-Sudirman Central', regId: 'REG-01', openDate: '2020-03-15', status: 'Active' },
      { id: 'BR-002', name: 'JKT-Kuningan City', regId: 'REG-01', openDate: '2022-08-10', status: 'Active' },
      { id: 'BR-003', name: 'JKT-Pondok Indah', regId: 'REG-01', openDate: '2023-01-20', status: 'Active' },
      { id: 'BR-004', name: 'JKT-Kelapa Gading', regId: 'REG-01', openDate: '2024-11-01', status: 'Active' },
      { id: 'BR-005', name: 'BDG-Dago Boulevard', regId: 'REG-02', openDate: '2019-05-12', status: 'Active' },
      { id: 'BR-006', name: 'BDG-Cihampelas Walk', regId: 'REG-02', openDate: '2024-02-15', status: 'Active' },
      { id: 'BR-007', name: 'SBY-Tunjungan Plaza', regId: 'REG-03', openDate: '2018-07-01', status: 'Active' },
      { id: 'BR-008', name: 'SBY-Dharmahusada', regId: 'REG-03', openDate: '2025-09-10', status: 'Active' }
    ];
    for (const b of branches) {
      await db.run('INSERT INTO Dim_Branch (Branch_ID, Branch_Name, Regional_ID, Open_Date, Status) VALUES (?, ?, ?, ?, ?)', 
        [b.id, b.name, b.regId, b.openDate, b.status]);
    }

    // Seed Calendar (last 12 months up to June 19, 2026)
    const calendar = generateCalendar('2025-06-20', '2026-06-19');
    for (const cal of calendar) {
      await db.run('INSERT INTO Dim_Calendar (Date, Day_of_Week, Is_Weekend, Is_Public_Holiday) VALUES (?, ?, ?, ?)',
        [cal.Date, cal.Day_of_Week, cal.Is_Weekend, cal.Is_Public_Holiday]);
    }

    // Seed Targets
    const targetTemplates: Record<string, { Weekday: number; Weekend: number; Holiday: number }> = {
      'BR-001': { Weekday: 25000000, Weekend: 35000000, Holiday: 40000000 },
      'BR-002': { Weekday: 20000000, Weekend: 28000000, Holiday: 30000000 },
      'BR-003': { Weekday: 18500000, Weekend: 25000000, Holiday: 28000000 },
      'BR-004': { Weekday: 22000000, Weekend: 30000000, Holiday: 32000000 },
      'BR-005': { Weekday: 15000000, Weekend: 20000000, Holiday: 22000000 },
      'BR-006': { Weekday: 12000000, Weekend: 16000000, Holiday: 18000000 },
      'BR-007': { Weekday: 24000000, Weekend: 32000000, Holiday: 35000000 },
      'BR-008': { Weekday: 10000000, Weekend: 14000000, Holiday: 15000000 }
    };

    for (const branchId of Object.keys(targetTemplates)) {
      const template = targetTemplates[branchId];
      await db.run('INSERT INTO Fact_Target (Branch_ID, Date_Type, Target_Amount) VALUES (?, ?, ?)', [branchId, 'Weekday', template.Weekday]);
      await db.run('INSERT INTO Fact_Target (Branch_ID, Date_Type, Target_Amount) VALUES (?, ?, ?)', [branchId, 'Weekend', template.Weekend]);
      await db.run('INSERT INTO Fact_Target (Branch_ID, Date_Type, Target_Amount) VALUES (?, ?, ?)', [branchId, 'Holiday', template.Holiday]);
    }

    // Seed Users (passwords: 'password123')
    const salt = bcrypt.genSaltSync(10);
    const passHash = bcrypt.hashSync('password123', salt);
    
    await db.run('INSERT INTO Users (Username, PasswordHash, Name, Title, Role, AllowedRegionalID, AllowedBranchID) VALUES (?, ?, ?, ?, ?, ?, ?)',
      ['budi', passHash, 'Bapak Budi', 'C-Level / Direktur', 'Budi', null, null]);
    
    await db.run('INSERT INTO Users (Username, PasswordHash, Name, Title, Role, AllowedRegionalID, AllowedBranchID) VALUES (?, ?, ?, ?, ?, ?, ?)',
      ['siti', passHash, 'Ibu Siti', 'Regional Manager', 'Siti', 'REG-01', null]);

    await db.run('INSERT INTO Users (Username, PasswordHash, Name, Title, Role, AllowedRegionalID, AllowedBranchID) VALUES (?, ?, ?, ?, ?, ?, ?)',
      ['andi', passHash, 'Andi', 'Branch Manager', 'Andi', 'REG-01', 'BR-001']);

    // Seed Sales (12 months of daily transactions)
    const branchPerformanceProfiles: Record<string, { mean: number; variance: number }> = {
      'BR-001': { mean: 1.12, variance: 0.05 },
      'BR-002': { mean: 0.96, variance: 0.04 },
      'BR-003': { mean: 0.85, variance: 0.04 },
      'BR-004': { mean: 0.75, variance: 0.06 },
      'BR-005': { mean: 1.05, variance: 0.05 },
      'BR-006': { mean: 0.88, variance: 0.07 },
      'BR-007': { mean: 0.98, variance: 0.04 },
      'BR-008': { mean: 0.82, variance: 0.08 }
    };

    let transactionCounter = 100000;
    const ANCHOR_DATE = '2026-06-19';

    for (const cal of calendar) {
      const isAnchorDate = cal.Date === ANCHOR_DATE;
      const dateType = cal.Is_Public_Holiday ? 'Holiday' : cal.Is_Weekend ? 'Weekend' : 'Weekday';

      for (const b of branches) {
        const template = targetTemplates[b.id] || { Weekday: 10000000, Weekend: 15000000, Holiday: 18000000 };
        const targetAmount = template[dateType];

        let achievementFactor = 1.0;
        if (isAnchorDate) {
          // Keep exactly consistent with the Stitch mockup numbers on 19 June 2026
          if (b.id === 'BR-001') achievementFactor = 1.14;
          else if (b.id === 'BR-002') achievementFactor = 0.96;
          else if (b.id === 'BR-003') achievementFactor = 0.85;
          else if (b.id === 'BR-004') achievementFactor = 0.75;
          else if (b.id === 'BR-005') achievementFactor = 1.08;
          else if (b.id === 'BR-006') achievementFactor = 0.89;
          else if (b.id === 'BR-007') achievementFactor = 0.97;
          else if (b.id === 'BR-008') achievementFactor = 0.79;
        } else {
          const profile = branchPerformanceProfiles[b.id];
          const u1 = Math.random() || 0.0001;
          const u2 = Math.random() || 0.0001;
          const randStdNormal = Math.sqrt(-2.0 * Math.log(u1)) * Math.sin(2.0 * Math.PI * u2);
          achievementFactor = profile.mean + profile.variance * randStdNormal;
          achievementFactor = Math.max(0.3, Math.min(1.5, achievementFactor));
        }

        const salesAmount = Math.round(targetAmount * achievementFactor);
        await db.run('INSERT INTO Fact_Sales (Transaction_ID, Branch_ID, Date, Total_Amount) VALUES (?, ?, ?, ?)',
          [`TX-${transactionCounter++}`, b.id, cal.Date, salesAmount]);
      }
    }

    await db.exec('COMMIT;');
    console.log('Seeding completed successfully!');
  } catch (error) {
    await db.exec('ROLLBACK;');
    console.error('Seeding failed! Rollback initiated.', error);
    throw error;
  }
}
