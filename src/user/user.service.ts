import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { User } from './entities/user.entity';
import * as bcrypt from 'bcrypt';

@Injectable()
export class UserService {
  constructor(
    @InjectRepository(User)
    private userRepository: Repository<User>,
  ) {}

  async create(createUserDto: CreateUserDto): Promise<User> {
    // Hash password ก่อนบันทึก
    const saltRounds = 10;
    const hashedPassword = await bcrypt.hash(createUserDto.password, saltRounds);
    
    // สร้าง user entity
    const user = this.userRepository.create({
      ...createUserDto,
      password: hashedPassword,
    });
    
    // บันทึกลง database (TypeORM จะ generate SQL ให้เอง)
    return await this.userRepository.save(user);
  }

  async findAll(): Promise<User[]> {
    return await this.userRepository.find();
  }

  async findOne(id: number): Promise<User | null> {
    return await this.userRepository.findOne({ where: { id } });
  }

  async findByEmail(email: string): Promise<User | null> {
    return await this.userRepository.findOne({ where: { email } });
  }

  async update(id: number, updateUserDto: UpdateUserDto): Promise<User | null> {
    // ถ้ามีการเปลี่ยน password ต้อง hash ใหม่
    if (updateUserDto.password) {
      const saltRounds = 10;
      updateUserDto.password = await bcrypt.hash(updateUserDto.password, saltRounds);
    }
    
    await this.userRepository.update(id, updateUserDto);
    return await this.userRepository.findOne({ where: { id } });
  }

  async remove(id: number): Promise<void> {
    await this.userRepository.delete(id);
  }

  async createGoogleUser(googleUserData: { email: string; name: string; googleId: string; picture?: string }): Promise<User> {
    const userData = {
      email: googleUserData.email,
      name: googleUserData.name,
      googleId: googleUserData.googleId,
      picture: googleUserData.picture,
      // ไม่ต้องใส่ password และ tel (จะเป็น null อัตโนมัติ)
    };
    
    const user = this.userRepository.create(userData);
    return await this.userRepository.save(user);
  }

  async findByGoogleId(googleId: string): Promise<User | null> {
    return await this.userRepository.findOne({ where: { googleId } });
  }

  // เพิ่ม method สำหรับตรวจสอบ password (ใช้ตอน login)
  // async validatePassword(plainPassword: string, hashedPassword: string): Promise<boolean> {
  //   return await bcrypt.compare(plainPassword, hashedPassword);
  // }
  // ไปเขียนที่ auth service แทนแล้ว
}
