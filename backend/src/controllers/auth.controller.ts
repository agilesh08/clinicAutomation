import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';

const prisma = new PrismaClient();
const JWT_SECRET = process.env.JWT_SECRET || 'your_fallback_secret_key';

export class AuthController {
  async login(req: Request, res: Response) {
    try {
      console.log('[AUTH] Login request received');
      console.log('[AUTH] Request body:', { username: req.body.username, password: '***' });
      
      const { username, password } = req.body;

      if (!username || !password) {
        console.log('[AUTH] Missing username or password');
        return res.status(400).json({ success: false, message: 'Username and password are required' });
      }

      console.log(`[AUTH] Attempting to find user: ${username}`);
      
      const staff = await prisma.staff.findUnique({
        where: { username }
      });

      if (!staff) {
        console.log(`[AUTH] User not found: ${username}`);
        return res.status(401).json({ success: false, message: 'Invalid credentials' });
      }

      console.log(`[AUTH] User found: ${username}, verifying password...`);
      
      const isPasswordValid = await bcrypt.compare(password, staff.passwordHash);

      if (!isPasswordValid) {
        console.log(`[AUTH] Invalid password for user: ${username}`);
        return res.status(401).json({ success: false, message: 'Invalid credentials' });
      }

      console.log(`[AUTH] Password valid, generating JWT token`);
      
      const token = jwt.sign(
        { id: staff.id, username: staff.username, role: staff.role },
        JWT_SECRET,
        { expiresIn: '24h' }
      );

      console.log(`[AUTH] Login successful for user: ${username}`);
      
      return res.status(200).json({
        success: true,
        token,
        staff: {
          id: staff.id,
          username: staff.username,
          role: staff.role
        }
      });
    } catch (error) {
      console.error('[AUTH] Login error:', error);
      return res.status(500).json({ success: false, message: 'Internal server error' });
    }
  }
}

export const authController = new AuthController();
