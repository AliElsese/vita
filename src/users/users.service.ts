import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { User, UserDocument } from './schemas/user.schema.js';
import { Role } from '../auth/enums/role.enum.js';

export interface CreateUserInput {
  username: string;
  email: string;
  password: string;
  role: Role;
  phone?: string;
  avatar?: string;
  specialization?: string;
}

@Injectable()
export class UsersService {
  constructor(
    @InjectModel(User.name) private readonly userModel: Model<UserDocument>,
  ) {}

  async create(data: CreateUserInput): Promise<UserDocument> {
    const user = new this.userModel(data);
    return user.save();
  }

  async findByEmail(email: string): Promise<UserDocument | null> {
    return this.userModel.findOne({ email: email.toLowerCase().trim() }).exec();
  }

  async findByEmailOrPhoneWithPassword(
    emailOrPhone: string,
  ): Promise<UserDocument | null> {
    const normalized = emailOrPhone.trim();
    return this.userModel
      .findOne({
        $or: [{ email: normalized.toLowerCase() }, { phone: normalized }],
      })
      .select('+password')
      .exec();
  }

  async findById(id: string): Promise<UserDocument | null> {
    return this.userModel.findById(id).exec();
  }

  async getProfile(userId: string): Promise<UserDocument> {
    const user = await this.userModel.findById(userId).exec();
    if (!user) {
      throw new NotFoundException('User not found');
    }
    return user;
  }

  async findAllDoctors(specialization?: string): Promise<UserDocument[]> {
    const filter: Record<string, unknown> = { role: Role.DOCTOR };

    if (specialization && specialization.trim().length > 0) {
      const escaped = specialization
        .trim()
        .replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      filter.specialization = { $regex: escaped, $options: 'i' };
    }

    return this.userModel.find(filter).sort({ createdAt: -1 }).exec();
  }
}
