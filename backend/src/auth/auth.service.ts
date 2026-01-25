import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

@Injectable()
export class AuthService {
  constructor(private jwtService: JwtService) {}

  async validateMerchant(username: string, pin: string): Promise<any> {
    const merchant = await prisma.merchant.findUnique({
      where: { username },
    });

    if (merchant && (await bcrypt.compare(pin, merchant.pin))) {
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      const { pin, ...result } = merchant;
      return result;
    }
    return null;
  }

  async validateStudent(nis: string, parentPhone: string): Promise<any> {
    const student = await prisma.student.findFirst({
      where: {
        nis: nis,
        parentPhone: parentPhone,
      },
      include: {
        wallet: true,
      },
    });

    if (student) {
      if (!student.isActive) throw new UnauthorizedException('Student is inactive');
      return student;
    }
    return null;
  }

  async login(user: any) {
    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }
    const payload = { username: user.username, sub: user.id, role: 'merchant' };
    return {
      access_token: this.jwtService.sign(payload),
    };
  }

  async loginParent(student: any) {
    if (!student) {
      throw new UnauthorizedException('Invalid credentials');
    }
    // Payload distinguishes role
    const payload = { 
      username: student.nis, 
      sub: student.id, 
      role: 'parent',
      name: student.name 
    };
    return {
      access_token: this.jwtService.sign(payload),
      student: {
        id: student.id,
        name: student.name,
        nis: student.nis,
        schoolId: student.schoolId,
        balance: student.wallet?.balance || 0,
      }
    };
  }

  async getProfile(userId: string) {
    // Try as student
    const student = await prisma.student.findUnique({
      where: { id: userId },
      include: { wallet: true },
    });

    if (student) {
      return {
        id: student.id,
        name: student.name,
        nis: student.nis,
        schoolId: student.schoolId,
        balance: student.wallet?.balance || 0,
        role: 'parent',
      };
    }

    // Try as merchant
    const merchant = await prisma.merchant.findUnique({
      where: { id: userId },
    });
    
    if (merchant) {
       return {
         id: merchant.id,
         name: merchant.username,
         role: 'merchant',
       };
    }
    
    return null;
  }
}
