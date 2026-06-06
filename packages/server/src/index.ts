import http from 'http';
import app from './app';
import { env } from './config/env';
import { prisma } from './utils/prisma';
import { setupSocket } from './socket';

const server = http.createServer(app);

// Initialize Socket.io
setupSocket(server);

server.listen(env.PORT, () => {
  console.log(`\n========================================`);
  console.log(`  🏪 نظام إدارة السوبرماركت`);
  console.log(`  🌐 http://localhost:${env.PORT}`);
  console.log(`  📡 API: http://localhost:${env.PORT}/api`);
  console.log(`  ⏰ ${new Date().toLocaleString('ar-SA')}`);
  console.log(`========================================\n`);
});

// Graceful shutdown
process.on('SIGINT', async () => {
  console.log('\n🛑 Shutting down gracefully...');
  await prisma.$disconnect();
  server.close(() => process.exit(0));
});
