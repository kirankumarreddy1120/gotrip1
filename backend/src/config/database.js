let isConnected = false;

async function connectDB() {
  if (isConnected) return;

  isConnected = true;
  console.log('Using in-memory development store for data operations');
}

module.exports = { connectDB };
