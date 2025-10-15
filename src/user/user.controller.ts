import { Controller, Get, Post, Body, Patch, Param, Delete, HttpException, HttpStatus, UseGuards, Request } from '@nestjs/common';
import { UserService } from './user.service';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { User } from './entities/user.entity';
import { JwtAuthGuard } from 'src/auth/jwt-auth.guard';


@Controller('users') // เปลี่ยนเป็น 'users' ตาม REST convention
export class UserController {
  constructor(private readonly userService: UserService) {}

  

  @Post()
  async create(@Body() createUserDto: CreateUserDto): Promise<User> {
    try {
      // ตรวจสอบว่า email ซ้ำหรือไม่
      const existingUser = await this.userService.findByEmail(createUserDto.email);
      if (existingUser) {
        throw new HttpException('Email already exists', HttpStatus.CONFLICT);
      }
      
      const user = await this.userService.create(createUserDto);
      // ไม่ return password กลับไป
      const { password, ...result } = user;
      return result as User;
    } catch (error) {
      if (error instanceof HttpException) {
        throw error;
      }
      throw new HttpException('Failed to create user', HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  @Get()
  async findAll(): Promise<User[]> {
    const users = await this.userService.findAll();
    // ไม่ return password ทั้งหมด
    return users.map(user => {
      const { password, ...result } = user;
      return result as User;
    });
  }

  @UseGuards(JwtAuthGuard)
  @Get('profile')
  async getProfile(@Request() req): Promise<User> {
    const user = await this.userService.findByEmail(req.user.email);
    if (!user) {
      throw new HttpException('User not found', HttpStatus.NOT_FOUND);
    }

    // ไม่ return password
    const { password, ...result } = user;
    return result as User;
  }

  @Get(':id')
  async findOne(@Param('id') id: string): Promise<User> {
    const user = await this.userService.findOne(+id);
    if (!user) {
      throw new HttpException('User not found', HttpStatus.NOT_FOUND);
    }
    
    // ไม่ return password
    const { password, ...result } = user;
    return result as User;
  }

  @Patch(':id')
  async update(@Param('id') id: string, @Body() updateUserDto: UpdateUserDto): Promise<User> {
    const user = await this.userService.findOne(+id);
    if (!user) {
      throw new HttpException('User not found', HttpStatus.NOT_FOUND);
    }
    
    // ถ้าจะเปลี่ยน email ต้องตรวจสอบว่าไม่ซ้ำ
    if (updateUserDto.email && updateUserDto.email !== user.email) {
      const existingUser = await this.userService.findByEmail(updateUserDto.email);
      if (existingUser) {
        throw new HttpException('Email already exists', HttpStatus.CONFLICT);
      }
    }
    
    const updatedUser = await this.userService.update(+id, updateUserDto);
    if (!updatedUser) {
      throw new HttpException('Failed to update user', HttpStatus.INTERNAL_SERVER_ERROR);
    }
    
    const { password, ...result } = updatedUser;
    return result as User;
  }

  @Delete(':id')
  async remove(@Param('id') id: string): Promise<{ message: string }> {
    const user = await this.userService.findOne(+id);
    if (!user) {
      throw new HttpException('User not found', HttpStatus.NOT_FOUND);
    }
    
    await this.userService.remove(+id);
    return { message: 'User deleted successfully' };
  }
}
