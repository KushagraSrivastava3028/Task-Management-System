import Task from '../models/Task.js';

export const getDashboardStats = async (req, res) => {
  const isAdmin = req.user.role === 'Admin';
  
  const query = isAdmin ? {} : { assigneeId: req.user._id };

  const tasks = await Task.find(query);

  const total = tasks.length;
  const done = tasks.filter(t => t.status === 'Done').length;
  const inProgress = tasks.filter(t => t.status === 'In Progress').length;
  
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const overdue = tasks.filter(t => {
    if (t.status === 'Backlog') return true;
    if (t.status === 'Done' || !t.dueDate) return false;
    const dueDate = new Date(t.dueDate);
    dueDate.setHours(0, 0, 0, 0);
    return dueDate < today;
  }).length;

  res.json({
    total,
    done,
    inProgress,
    overdue
  });
};
