import { Injectable } from '@nestjs/common';
import { CreateAuthDto } from './dto/create-auth.dto';
import { UpdateAuthDto } from './dto/update-auth.dto';
import { UserService } from '../user/user.service';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { access } from 'fs';

@Injectable()
export class AuthService {
  constructor(
    private userService: UserService,
    private jwtService: JwtService
  ) {}

  async validateUser(email: string, pass: string): Promise<any> {
    console.log('Attempting to validate user:', email);
    
    const user = await this.userService.findByEmail(email);
    if (!user) {
      console.log('User not found:', email);
      return null;
    }
    
    console.log('User found, checking password...');
    const isPasswordValid = await bcrypt.compare(pass, user.password);
    
    if (isPasswordValid) {
      console.log('Password is valid');
      const { password, ...result } = user;
      return result;
    }
    
    console.log('Password is invalid');
    return null;
  }

  async login(user:any){
    const payload = { email: user.email, sub: user.id };
    return {
      access_token: this.jwtService.sign(payload),
    };
  }

  async googleLogin(req): Promise<any> {
    if (!req.user) {
      throw new Error("User not found");
    }
    
    const { email, name, googleId, picture } = req.user;
    console.log('Google user data:', req.user);
    
    // ตรวจสอบว่ามี user อยู่แล้วหรือไม่ (ทั้ง email และ googleId)
    let user = await this.userService.findByEmail(email);
    
    if (!user) {
      // สร้าง user ใหม่สำหรับ Google OAuth
      console.log('Creating new Google user...');
      user = await this.userService.createGoogleUser({
        email,
        name,
        googleId,
        picture
      });
    } else if (!user.googleId) {
      // ถ้ามี user แล้วแต่ยังไม่ link กับ Google ให้ update
      console.log('Linking existing user with Google...');
      const updatedUser = await this.userService.update(user.id, { googleId, picture });
      user = updatedUser || user;
    }

    if (!user) {
      throw new Error("Failed to create or find user");
    }

    const payload = { email: user.email, sub: user.id };

    return {
      access_token: this.jwtService.sign(payload),
    };
  }
}
