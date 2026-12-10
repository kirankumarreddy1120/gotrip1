const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const guideSchema = new mongoose.Schema(
  {
    guideId: {
      type: String,
      required: true,
      unique: true,
      trim: true
    },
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
    languages: [
      {
        type: String,
        trim: true
      }
    ],
    experience: {
      type: Number,
      default: 0,
      min: 0
    },
    governmentId: {
      type: String,
      required: true,
      trim: true
    },
    profileImage: {
      type: String,
      default: ''
    },
    availability: {
      type: Boolean,
      default: true
    },
    rating: {
      type: Number,
      default: 0,
      min: 0,
      max: 5
    },
    completedTours: {
      type: Number,
      default: 0,
      min: 0
    },
    verificationStatus: {
      type: String,
      enum: ['pending', 'verified', 'rejected'],
      default: 'pending'
    },
    pushTokens: [
      {
        type: String,
        trim: true
      }
    ],
    role: {
      type: String,
      enum: ['traveller', 'admin', 'driver', 'guide'],
      default: 'guide'
    }
  },
  {
    timestamps: true
  }
);

guideSchema.pre('save', async function hashPassword(next) {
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

guideSchema.methods.comparePassword = async function comparePassword(candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

module.exports = mongoose.model('Guide', guideSchema);
