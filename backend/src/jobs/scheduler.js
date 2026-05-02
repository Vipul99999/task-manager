const Task = require('../models/Task');
const Notification = require('../models/Notification');

exports.startSchedulers = () => {
  setInterval(async () => {
    const overdue = await Task.find({ dueDate: { $lt: new Date() }, status: { $ne: 'Done' } }).limit(20);
    for (const t of overdue) {
      await Notification.create({ user: t.assignedTo, message: `Task overdue: ${t.title}`, type: 'overdue' });
    }
  }, 1000 * 60 * 30).unref();
};
