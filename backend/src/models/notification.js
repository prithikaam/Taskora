import mongoose from 'mongoose';

const notificationSchema = new mongoose.Schema(
  {
    id: { type: String, required: true, unique: true, trim: true },
    recipientRole: { type: String, default: 'all' },
    userId: { type: String, required: true, index: true },
    category: { type: String, required: true },
    title: { type: String, required: true },
    message: { type: String, required: true },
    taskId: { type: String, default: null },
    read: { type: Boolean, default: false },
    createdAt: { type: String, default: '' },
  },
  { timestamps: true }
);

notificationSchema.index({ userId: 1, read: 1, createdAt: -1 });

export const Notification =
  mongoose.models.Notification || mongoose.model('Notification', notificationSchema);
