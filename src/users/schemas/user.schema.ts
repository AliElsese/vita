import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';
import { Role } from '../../auth/enums/role.enum.js';

export type UserDocument = HydratedDocument<User>;

@Schema({ timestamps: true })
export class User {
  @Prop({ required: true, trim: true })
  username: string;

  @Prop({ required: true, unique: true, lowercase: true, trim: true })
  email: string;

  @Prop({ required: true, select: false })
  password: string;

  @Prop({ type: String, enum: Role, default: Role.PATIENT })
  role: Role;

  @Prop({ trim: true, unique: true, sparse: true })
  phone?: string;

  @Prop({ trim: true })
  avatar?: string;

  @Prop({ trim: true })
  specialization?: string;
}

export const UserSchema = SchemaFactory.createForClass(User);
