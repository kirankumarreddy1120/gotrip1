const dns = require('dns');
const mongoose = require('mongoose');

const uri = 'mongodb+srv://reddycnandakishor_db_user:MyTrip2026Secure@cluster0.sjc169l.mongodb.net/?appName=Cluster0';

const dnsServers = ['8.8.8.8', '1.1.1.1'];

dns.setServers(dnsServers);
console.log(`[dns] Node.js ${process.version}`);
console.log(`[dns] DNS servers: ${dns.getServers().join(', ')}`);
console.log(`[dns] MongoDB host: ${new URL(uri).host}`);

mongoose.connect(uri)
  .then(() => {
    console.log("✅ Connected to MongoDB Atlas");
    process.exit(0);
  })
  .catch((err) => {
    console.error("❌ Connection Error:");
    console.error(err);
    process.exit(1);
  });
