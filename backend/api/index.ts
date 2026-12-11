import type { IncomingMessage, ServerResponse } from 'http';
import app from '../src/app';
import { connectDatabase } from '../src/config/db';
import { env } from '../src/config/env';

export default async function handler(req: IncomingMessage, res: ServerResponse) {
  await connectDatabase(env.MONGODB_URI);
  return app(req as Parameters<typeof app>[0], res as Parameters<typeof app>[1]);
}
