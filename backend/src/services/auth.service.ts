import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { env } from '../config/env';
import { IUser, UserModel } from '../models/user.model';
import { AuthenticatedUser, AuthTokenPayload } from '../types/domain.types';
import { AppError } from '../utils/appError';
import { LoginInput, RegisterInput } from '../validators/auth.validator';

export interface AuthResponse {
  user: AuthenticatedUser;
  token: string;
}

function toAuthenticatedUser(user: IUser): AuthenticatedUser {
  return {
    id: user._id.toString(),
    name: user.name,
    email: user.email,
    role: user.role,
  };
}

function signToken(user: AuthenticatedUser): string {
  const payload: AuthTokenPayload = {
    sub: user.id,
    email: user.email,
    role: user.role,
  };

  return jwt.sign(payload, env.JWT_SECRET, {
    expiresIn: env.JWT_EXPIRES_IN as jwt.SignOptions['expiresIn'],
  });
}

export class AuthService {
  async register(input: RegisterInput): Promise<AuthResponse> {
    const normalizedEmail = input.email.trim().toLowerCase();
    const existing = await UserModel.findOne({ email: normalizedEmail });

    if (existing) {
      throw new AppError('An account with this email already exists', 409);
    }

    const passwordHash = await bcrypt.hash(input.password, env.BCRYPT_SALT_ROUNDS);

    const createdUser = await UserModel.create({
      name: input.name.trim(),
      email: normalizedEmail,
      passwordHash,
      role: 'USER',
    });

    const user = toAuthenticatedUser(createdUser);
    const token = signToken(user);

    return { user, token };
  }

  async login(input: LoginInput): Promise<AuthResponse> {
    const normalizedEmail = input.email.trim().toLowerCase();
    const userDoc = await UserModel.findOne({ email: normalizedEmail }).select('+passwordHash');

    if (!userDoc) {
      throw new AppError('Invalid email or password', 401);
    }

    const isPasswordValid = await bcrypt.compare(input.password, userDoc.passwordHash);
    if (!isPasswordValid) {
      throw new AppError('Invalid email or password', 401);
    }

    const user = toAuthenticatedUser(userDoc);
    const token = signToken(user);

    return { user, token };
  }

  async getProfile(userId: string): Promise<AuthenticatedUser> {
    const userDoc = await UserModel.findById(userId);
    if (!userDoc) {
      throw new AppError('User not found', 404);
    }
    return toAuthenticatedUser(userDoc);
  }
}

export const authService = new AuthService();
