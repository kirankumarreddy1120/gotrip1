const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const travellerSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true
    },
    phone: {
      type: String,
      required: true,
      trim: true
    },
    password: {
      type: String,
      required: true,
      minlength: 6
    },
    profileImage: {
      type: String,
      default: ''
    },
    preferredLanguage: {
      type: String,
      default: ''
    },
    bio: {
      type: String,
      default: ''
    },
    wishlist: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Destination'
      }
    ],
    bookings: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Booking'
      }
    ],
    notifications: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Notification'
      }
    ],
    pushTokens: [
      {
        type: String,
        trim: true
      }
    ],
    role: {
      type: String,
      enum: ['traveller', 'admin', 'driver', 'guide'],
      default: 'traveller'
    }
  },
  {
    timestamps: true
  }
);

travellerSchema.pre('save', async function hashPassword(next) {
  if (!this.isModified('password')) {
    return next();
  }

  try {
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
    return next();
  } catch (error) {
    return next(error);
  }
});

travellerSchema.methods.comparePassword = async function comparePassword(candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

module.exports = mongoose.model('Traveller', travellerSchema);
