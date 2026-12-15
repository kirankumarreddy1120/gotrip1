require('dotenv').config();

const dns = require('dns');
const mongoose = require('mongoose');

const uri = process.env.MONGODB_URI;

if (!uri) {
  console.error('MONGODB_URI is missing from backend/.env');
  process.exit(1);
}

const dnsServers = ['8.8.8.8', '1.1.1.1'];

dns.setServers(dnsServers);
console.log(`[dns] Node.js ${process.version}`);
console.log(`[dns] DNS servers: ${dns.getServers().join(', ')}`);
const uriMatch = uri.match(/^mongodb(?:\+srv)?:\/\/[^@]+@([^/?]+)(?:\/[^?]*)?(?:\?.*)?$/);
function normalizeMongoUri(value) {
  const schemeIndex = value.indexOf('://');
  if (schemeIndex < 0) return value;

  const protocol = value.slice(0, schemeIndex);
  const rest = value.slice(schemeIndex + 3);
  const separatorIndex = rest.lastIndexOf('@');
  if (separatorIndex < 0) return value;

  const credentials = rest.slice(0, separatorIndex);
  const hostAndOptions = rest.slice(separatorIndex + 1);
  const credentialSeparator = credentials.indexOf(':');
  if (credentialSeparator < 0) return value;

  const username = credentials.slice(0, credentialSeparator);
  let password = credentials.slice(credentialSeparator + 1);
  try {
    password = decodeURIComponent(password);
  } catch {
    // Keep the raw password when it is not already URI-encoded.
  }

  const queryIndex = hostAndOptions.indexOf('?');
  const hostSection = queryIndex >= 0 ? hostAndOptions.slice(0, queryIndex) : hostAndOptions;
  const query = queryIndex >= 0 ? hostAndOptions.slice(queryIndex) : '';
  const slashIndex = hostSection.indexOf('/');
  const host = slashIndex >= 0 ? hostSection.slice(0, slashIndex) : hostSection;
  const configuredDatabase = slashIndex >= 0 ? hostSection.slice(slashIndex + 1) : '';
  const database = configuredDatabase || 'gotrip';

  return `${protocol}://${encodeURIComponent(username)}:${encodeURIComponent(password)}@${host}/${database}${query}`;
}

const normalizedUri = normalizeMongoUri(uri);
const normalizedHost = normalizedUri.includes('@') ? normalizedUri.split('@')[1].split(/[/?]/)[0] : 'invalid URI';
console.log(`[dns] MongoDB host: ${normalizedHost}`);

mongoose.connect(normalizedUri)
  .then(() => {
    console.log("✅ Connected to MongoDB Atlas");
    process.exit(0);
  })
  .catch((err) => {
    console.error("❌ Connection Error:");
    console.error(err);
    process.exit(1);
  });
