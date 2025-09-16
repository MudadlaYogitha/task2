import mongoose from 'mongoose';

const AppointmentSchema = new mongoose.Schema({
  buyer: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  seller: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  startTime: {
    type: Date,
    required: true,
  },
  endTime: {
    type: Date,
    required: true,
  },
  title: {
    type: String,
    required: true,
  },
  description: {
    type: String,
    maxLength: 1000,
  },
  status: {
    type: String,
    enum: ['pending', 'confirmed', 'cancelled', 'completed'],
    default: 'confirmed',
  },
  googleEventId: {
    type: String,
  },
  buyerEventId: {
    type: String,
  },
  sellerEventId: {
    type: String,
  },
  meetingLink: {
    type: String,
  },
  notes: {
    type: String,
    maxLength: 500,
  },
}, {
  timestamps: true,
});

// Compound index for efficient queries
AppointmentSchema.index({ buyer: 1, startTime: -1 });
AppointmentSchema.index({ seller: 1, startTime: -1 });
AppointmentSchema.index({ startTime: 1, endTime: 1 });

export default mongoose.models.Appointment || mongoose.model('Appointment', AppointmentSchema);