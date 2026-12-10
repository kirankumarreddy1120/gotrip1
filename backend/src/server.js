const app = require('./app');
const { connectDB } = require('./config/database');
const { PORT, NODE_ENV } = require('./config/env');

async function startServer() {
  await connectDB();
  app.listen(PORT, () => {
    console.log(`GoTrip backend running on port ${PORT} in ${NODE_ENV} mode`);
  });
}

startServer().catch((error) => {
  console.error('Failed to start server', error);
  process.exit(1);
});
