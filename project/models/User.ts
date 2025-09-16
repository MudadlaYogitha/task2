import mongoose from 'mongoose';

const UserSchema = new mongoose.Schema({
  email: {
    type: String,
    required: true,
    unique: true,
  },
  name: {
    type: String,
    required: true,
  },
  image: {
    type: String,
  },
  googleId: {
    type: String,
    unique: true,
    sparse: true,
  },
  role: {
    type: String,
    enum: ['buyer', 'seller'],
    required: true,
  },
  // Seller specific fields
  refreshToken: {
    type: String,
    select: false, // Don't include in regular queries
  },
  accessToken: {
    type: String,
    select: false,
  },
  tokenExpiry: {
    type: Date,
    select: false,
  },
  calendarId: {
    type: String,
  },
  availability: {
    monday: { start: String, end: String, available: { type: Boolean, default: true } },
    tuesday: { start: String, end: String, available: { type: Boolean, default: true } },
    wednesday: { start: String, end: String, available: { type: Boolean, default: true } },
    thursday: { start: String, end: String, available: { type: Boolean, default: true } },
    friday: { start: String, end: String, available: { type: Boolean, default: true } },
    saturday: { start: String, end: String, available: { type: Boolean, default: false } },
    sunday: { start: String, end: String, available: { type: Boolean, default: false } },
  },
  bio: {
    type: String,
    maxLength: 500,
  },
  hourlyRate: {
    type: Number,
    min: 0,
  },
  services: [String],
}, {
  timestamps: true,
});

// Default availability setup for new sellers
UserSchema.pre('save', function(next) {
  if (this.role === 'seller' && this.isNew && !this.availability) {
    this.availability = {
      monday: { start: '09:00', end: '17:00', available: true },
      tuesday: { start: '09:00', end: '17:00', available: true },
      wednesday: { start: '09:00', end: '17:00', available: true },
      thursday: { start: '09:00', end: '17:00', available: true },
      friday: { start: '09:00', end: '17:00', available: true },
      saturday: { start: '09:00', end: '17:00', available: false },
      sunday: { start: '09:00', end: '17:00', available: false },
    };
  }
  next();
});

export default mongoose.models.User || mongoose.model('User', UserSchema);