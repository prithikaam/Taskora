import mongoose from 'mongoose';

const workspaceSchema = new mongoose.Schema(
  {
    id: { type: String, required: true, unique: true, trim: true },
    name: { type: String, required: true, trim: true },
    code: { type: String, required: true, unique: true, trim: true },
    description: { type: String, default: '' },
    plan: { type: String, default: 'Free' },
    color: { type: String, default: '#4338ca' },
  },
  { timestamps: true }
);

export const Workspace = mongoose.models.Workspace || mongoose.model('Workspace', workspaceSchema);
