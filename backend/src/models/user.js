import mongoose from 'mongoose';

const userSchema = new mongoose.Schema(
  {
    id: { type: String, required: true, unique: true, trim: true },
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    role: { type: String, required: true, enum: ['admin', 'leader', 'member'] },
    passwordHash: { type: String, select: false },
    tokenVersion: { type: Number, default: 0, select: false },
    title: { type: String, default: '' },
    departmentId: { type: String, default: null },
    workspaceIds: { type: [String], default: [] },
    avatarColor: { type: String, default: '#4338ca' },
    status: { type: String, default: 'Active' },
    location: { type: String, default: '' },
    joinedAt: { type: String, default: '' },
  },
  { timestamps: true }
);

export const User = mongoose.models.User || mongoose.model('User', userSchema);
