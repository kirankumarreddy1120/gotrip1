const test = require('node:test');
const assert = require('node:assert/strict');
const { createNotification, getNotifications, markNotificationAsRead, deleteNotification } = require('../services/notificationService');
const { Traveller, Notification } = require('../models');

test('notification service exposes list, read, and delete flows', async () => {
  const originalTravellerFindById = Traveller.findById;
  const originalNotificationFindOne = Notification.findOne;
  const originalNotificationFindOneAndDelete = Notification.findOneAndDelete;

  Traveller.findById = () => ({
    populate: async () => ({ notifications: [{ _id: 'notif-1', isRead: false }] }),
    save: async function () {},
    notifications: ['notif-1']
  });

  Notification.findOne = async () => ({
    save: async function () {
      this.isRead = true;
    }
  });

  Notification.findOneAndDelete = async () => ({ _id: 'notif-1' });

  try {
    const list = await getNotifications('traveller-1');
    assert.equal(list.length, 1);

    const updated = await markNotificationAsRead('traveller-1', 'notif-1');
    assert.equal(updated.isRead, true);

    const deleted = await deleteNotification('traveller-1', 'notif-1');
    assert.equal(deleted.deleted, true);
  } finally {
    Traveller.findById = originalTravellerFindById;
    Notification.findOne = originalNotificationFindOne;
    Notification.findOneAndDelete = originalNotificationFindOneAndDelete;
  }
});

test('notification service creates a recipient notification and links it to the recipient model', async () => {
  const originalTravellerFindById = Traveller.findById;
  const originalNotificationCreate = Notification.create;

  const savedNotifications = [];
  const recipient = {
    _id: 'traveller-2',
    notifications: [],
    save: async function () {
      this.saved = true;
    }
  };

  Traveller.findById = async () => recipient;
  Notification.create = async (payload) => {
    const doc = { _id: 'notif-2', ...payload };
    savedNotifications.push(doc);
    return doc;
  };

  try {
    const created = await createNotification({ recipientId: 'traveller-2', recipientRole: 'traveller', title: 'Trip reminder', message: 'Your trip begins soon.', type: 'reminder' });

    assert.equal(created.title, 'Trip reminder');
    assert.equal(savedNotifications[0].traveller, 'traveller-2');
    assert.equal(recipient.notifications[0], 'notif-2');
  } finally {
    Traveller.findById = originalTravellerFindById;
    Notification.create = originalNotificationCreate;
  }
});
