const http = require('http');
const { Server } = require('socket.io');
const { configureDns } = require('./config/dns');
const app = require('./app');
const { connectDatabase } = require('./config/database');

configureDns();
const { PORT } = require('./config/env');
const { bindRealtimeTrips } = require('./services/advancedFeatureService');

async function startServer() {
  try {
    await connectDatabase();

    const server = http.createServer(app);
    const io = new Server(server, {
      cors: {
        origin: '*',
        methods: ['GET', 'POST']
      }
    });

    bindRealtimeTrips(io);

    server.listen(PORT, () => {
      console.log(`GoTrip backend running on port ${PORT}`);
    });
  } catch (error) {
    console.error('Failed to start server:', error.message);
    process.exit(1);
  }
}

startServer();
