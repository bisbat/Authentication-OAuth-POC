import { Controller, Get, Post, Body, Patch, Param, Delete, Request, UseGuards, Res } from '@nestjs/common';
import { AuthService } from './auth.service';
import { CreateAuthDto } from './dto/create-auth.dto';
import { UpdateAuthDto } from './dto/update-auth.dto';
// import LocalAuthGuard from its correct location
import { LocalAuthGuard } from './local-auth.guard';
import { GoogleAuthGuard } from './google-auth.guard';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @UseGuards(LocalAuthGuard)
  @Post('/login')
  async login(@Request() req,@Res({passthrough:true})res) {
    const {access_token} = await this.authService.login(req.user);
    // save to cookie
    res.cookie('access_token', access_token, { httpOnly: true });

    return { message: 'Login successful' };
  }

  @UseGuards(GoogleAuthGuard)
  @Get('google')
  async googleAuth(@Request() req) {
    // initiates the Google OAuth2 login flow
  }

  @UseGuards(GoogleAuthGuard)
  @Get('google/callback')
  async googleAuthRedirect(@Request() req, @Res({passthrough:true})res) {
    const {access_token} = await this.authService.googleLogin(req);
    res.cookie('access_token', access_token, { httpOnly: true });
    return { message: 'Google login successful' };
  }

  @Get('logout')
  async logout(@Request() req, @Res({passthrough:true})res) {
    res.clearCookie('access_token');
    return { message: 'Logout successful' };
  }
}
