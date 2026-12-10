const { Traveller, Driver, Guide } = require('../models');

const recipientModels = {
  traveller: Traveller,
  driver: Driver,
  guide: Guide
};

async function registerPushToken(userId, role = 'traveller', token) {
  const model = recipientModels[role];
  if (!model) {
    const error = new Error('Unsupported recipient role');
    error.statusCode = 400;
    throw error;
  }

  const recipient = await model.findById(userId);
  if (!recipient) {
    const error = new Error(`${role} not found`);
    error.statusCode = 404;
    throw error;
  }

  recipient.pushTokens = recipient.pushTokens || [];
  if (!recipient.pushTokens.includes(token)) {
    recipient.pushTokens.push(token);
    await recipient.save();
  }

  return { registered: true, token };
}

module.exports = {
  registerPushToken
};
