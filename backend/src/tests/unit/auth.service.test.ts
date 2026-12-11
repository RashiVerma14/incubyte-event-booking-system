import jwt from 'jsonwebtoken';
import { env } from '../../config/env';
import { UserModel } from '../../models/user.model';
import { AuthService } from '../../services/auth.service';
import { clearTestDb, connectTestDb, disconnectTestDb } from '../setup/testDb';

describe('AuthService (Unit)', () => {
  const authService = new AuthService();

  beforeAll(async () => {
    await connectTestDb();
  });

  afterEach(async () => {
    await clearTestDb();
  });

  afterAll(async () => {
    await disconnectTestDb();
  });

  it('registers a new USER with hashed password and returns a valid JWT', async () => {
    const result = await authService.register({
      name: 'Aarav Mehta',
      email: 'aarav@example.com',
      password: 'Password123!',
    });

    expect(result.user.email).toBe('aarav@example.com');
    expect(result.user.role).toBe('USER');
    expect(result.token).toBeTruthy();

    const storedUser = await UserModel.findOne({ email: 'aarav@example.com' }).select(
      '+passwordHash',
    );
    expect(storedUser).not.toBeNull();
    expect(storedUser!.passwordHash).not.toBe('Password123!');
    expect(storedUser!.passwordHash.startsWith('$2')).toBe(true);

    const decoded = jwt.verify(result.token, env.JWT_SECRET) as { sub: string; role: string };
    expect(decoded.sub).toBe(result.user.id);
    expect(decoded.role).toBe('USER');
  });

  it('rejects duplicate email registration', async () => {
    await authService.register({
      name: 'User One',
      email: 'dup@example.com',
      password: 'Password123!',
    });

    await expect(
      authService.register({
        name: 'User Two',
        email: 'DUP@example.com',
        password: 'Password456!',
      }),
    ).rejects.toMatchObject({
      statusCode: 409,
    });
  });

  it('authenticates valid credentials and rejects wrong password', async () => {
    await authService.register({
      name: 'Neha Kapoor',
      email: 'neha@example.com',
      password: 'StrongPassword1!',
    });

    const loginResult = await authService.login({
      email: 'neha@example.com',
      password: 'StrongPassword1!',
    });

    expect(loginResult.user.email).toBe('neha@example.com');
    expect(loginResult.token).toBeTruthy();

    await expect(
      authService.login({
        email: 'neha@example.com',
        password: 'WrongPassword!',
      }),
    ).rejects.toMatchObject({
      statusCode: 401,
    });
  });

  it('rejects login for unknown email', async () => {
    await expect(
      authService.login({
        email: 'unknown@example.com',
        password: 'Password123!',
      }),
    ).rejects.toMatchObject({
      statusCode: 401,
    });
  });
});
