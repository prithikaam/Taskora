import mongoose from 'mongoose';

const teamSchema = new mongoose.Schema(
  {
    id: { type: String, required: true, unique: true, trim: true },
    workspaceId: { type: String, required: true, index: true },
    name: { type: String, required: true, trim: true },
    departmentId: { type: String, default: null },
    leaderId: { type: String, default: null },
    memberIds: { type: [String], default: [] },
    description: { type: String, default: '' },
  },
  { timestamps: true }
);

export const Team = mongoose.models.Team || mongoose.model('Team', teamSchema);
