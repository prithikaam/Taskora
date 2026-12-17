import mongoose from 'mongoose';

const milestoneSchema = new mongoose.Schema(
  {
    id: { type: String, required: true },
    title: { type: String, required: true },
    date: { type: String, default: '' },
  },
  { _id: false }
);

const projectSchema = new mongoose.Schema(
  {
    id: { type: String, required: true, unique: true, trim: true },
    workspaceId: { type: String, required: true, index: true },
    name: { type: String, required: true, trim: true },
    description: { type: String, default: '' },
    departmentId: { type: String, default: null },
    teamId: { type: String, default: null },
    ownerId: { type: String, required: true },
    memberIds: { type: [String], default: [] },
    startDate: { type: String, default: '' },
    targetDate: { type: String, default: '' },
    status: { type: String, default: 'Active' },
    priority: { type: String, default: 'Medium' },
    archived: { type: Boolean, default: false },
    milestones: { type: [milestoneSchema], default: [] },
  },
  { timestamps: true }
);

projectSchema.index({ workspaceId: 1, archived: 1 });

export const Project = mongoose.models.Project || mongoose.model('Project', projectSchema);
