import app from './app';
import { connectDatabase } from './config/db';
import { env } from './config/env';

async function startServer(): Promise<void> {
  await connectDatabase(env.MONGODB_URI);
  app.listen(env.PORT, () => {
    console.log(`Server running on http://localhost:${env.PORT} (${env.NODE_ENV})`);
  });
}

if (!process.env.VERCEL) {
  startServer().catch((error) => {
    console.error('Failed to start server:', error);
    process.exit(1);
  });
}

export default app;
