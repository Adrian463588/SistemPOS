import { Request, Response } from 'express';
import { getDatabase } from '../config/database';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { JWT_SECRET } from '../middleware/authMiddleware';

export class AuthController {
  static async login(req: Request, res: Response) {
    try {
      const { username, password } = req.body;
      
      if (!username || !password) {
        return res.status(400).json({ error: 'Username and password are required.' });
      }

      const db = await getDatabase();
      const user = await db.get('SELECT * FROM Users WHERE Username = ?', [username.toLowerCase()]);

      if (!user) {
        return res.status(401).json({ error: 'Invalid username or password.' });
      }

      const passwordMatch = bcrypt.compareSync(password, user.PasswordHash);
      if (!passwordMatch) {
        return res.status(401).json({ error: 'Invalid username or password.' });
      }

      // Generate JWT Token
      const token = jwt.sign(
        {
          username: user.Username,
          name: user.Name,
          role: user.Role,
          allowedRegionalId: user.AllowedRegionalID,
          allowedBranchId: user.AllowedBranchID
        },
        JWT_SECRET,
        { expiresIn: '24h' }
      );

      return res.json({
        token,
        user: {
          username: user.Username,
          name: user.Name,
          role: user.Role,
          title: user.Title,
          allowedRegionalId: user.AllowedRegionalID,
          allowedBranchId: user.AllowedBranchID
        }
      });
    } catch (error: any) {
      return res.status(500).json({ error: error.message });
    }
  }
}
export default AuthController;
