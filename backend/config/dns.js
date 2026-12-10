require('dotenv').config();

const dns = require('dns');

const dnsServers = ['8.8.8.8', '1.1.1.1'];

function getMongoHost(uri) {
  if (!uri) {
    return 'not configured';
  }

  try {
    const parsed = new URL(uri);
    return parsed.host;
  } catch (error) {
    return uri;
  }
}

function configureDns() {
  const currentServers = dns.getServers();
  if (JSON.stringify(currentServers) !== JSON.stringify(dnsServers)) {
    dns.setServers(dnsServers);
  }

  console.log(`[dns] Node.js ${process.version}`);
  console.log(`[dns] DNS servers: ${dns.getServers().join(', ')}`);
  console.log(`[dns] MongoDB host: ${getMongoHost(process.env.MONGODB_URI || '')}`);
}

configureDns();

module.exports = { dnsServers, configureDns };
