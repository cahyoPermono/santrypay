import { Body, Controller, Post, Get, UseGuards, Request, UnauthorizedException } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { AuthService } from './auth.service';

@Controller('auth')
export class AuthController {
  constructor(private authService: AuthService) {}

  @Post('login')
  async login(@Body() body: any) {
    const user = await this.authService.validateMerchant(body.username, body.pin);
    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }
    return this.authService.login(user);
  }
  @Post('login/parent')
  async loginParent(@Body() body: { nis: string; phone: string }) {
    const student = await this.authService.validateStudent(body.nis, body.phone);
    if (!student) {
      throw new UnauthorizedException('Invalid NIS or Phone Number');
    }
    return this.authService.loginParent(student);
  }

  @UseGuards(AuthGuard('jwt'))
  @Get('profile')
  async getProfile(@Request() req: any) {
    return this.authService.getProfile(req.user.userId);
  }
}
