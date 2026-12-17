import mongoose from 'mongoose';

const subtaskSchema = new mongoose.Schema(
  {
    id: { type: String, required: true },
    title: { type: String, required: true },
    completed: { type: Boolean, default: false },
  },
  { _id: false }
);

const checklistItemSchema = new mongoose.Schema(
  {
    id: { type: String, required: true },
    text: { type: String, required: true },
    checked: { type: Boolean, default: false },
  },
  { _id: false }
);

const attachmentSchema = new mongoose.Schema(
  {
    id: { type: String, required: true },
    name: { type: String, required: true },
    size: { type: String, default: '' },
    uploadedBy: { type: String, default: '' },
    uploadedAt: { type: String, default: '' },
  },
  { _id: false }
);

const commentSchema = new mongoose.Schema(
  {
    id: { type: String, required: true },
    authorId: { type: String, required: true },
    text: { type: String, required: true },
    createdAt: { type: String, default: '' },
  },
  { _id: false }
);

const activitySchema = new mongoose.Schema(
  {
    id: { type: String, required: true },
    actorId: { type: String, required: true },
    action: { type: String, required: true },
    createdAt: { type: String, default: '' },
  },
  { _id: false }
);

const taskSchema = new mongoose.Schema(
  {
    id: { type: String, required: true, unique: true, trim: true },
    title: { type: String, required: true, trim: true },
    description: { type: String, default: '' },
    workspaceId: { type: String, required: true, index: true },
    departmentId: { type: String, default: null },
    projectId: { type: String, default: null, index: true },
    teamId: { type: String, default: null },
    assigneeId: { type: String, default: null, index: true },
    creatorId: { type: String, required: true },
    startDate: { type: String, default: '' },
    dueDate: { type: String, default: '', index: true },
    priority: { type: String, required: true },
    status: { type: String, required: true },
    tags: { type: [String], default: [] },
    customFields: { type: mongoose.Schema.Types.Mixed, default: () => ({}) },
    subtasks: { type: [subtaskSchema], default: [] },
    checklist: { type: [checklistItemSchema], default: [] },
    attachments: { type: [attachmentSchema], default: [] },
    comments: { type: [commentSchema], default: [] },
    activity: { type: [activitySchema], default: [] },
  },
  { timestamps: true }
);

taskSchema.index({ workspaceId: 1, status: 1 });

export const Task = mongoose.models.Task || mongoose.model('Task', taskSchema);
