const mongoose = require('mongoose');

const taskSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, index: true },
    description: { type: String, default: '' },
    dueDate: { type: Date },
    priority: { type: String, enum: ['Low', 'Medium', 'High'], default: 'Medium' },
    status: { type: String, enum: ['To Do', 'In Progress', 'Done'], default: 'To Do', index: true },
    tags: [{ type: String, trim: true }],
    checklist: [{ text: String, done: { type: Boolean, default: false } }],
    attachments: [{ name: String, url: String }],
    comments: [{ _id: false, id: { type: String, default: () => new mongoose.Types.ObjectId().toString() }, parentId: String, author: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }, text: String, createdAt: { type: Date, default: Date.now } }],
    dependencies: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Task' }],
    recurring: { enabled: { type: Boolean, default: false }, cadence: { type: String, enum: ['daily','weekly','monthly'], default: 'weekly' } },
    blockedBy: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Task' }],
    project: { type: mongoose.Schema.Types.ObjectId, ref: 'Project', required: true, index: true },
    assignedTo: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Task', taskSchema);
