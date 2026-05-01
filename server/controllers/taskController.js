import Task from '../models/Task.js';
import Project from '../models/Project.js';

export const createTask = async (req, res) => {
  const { title, description, priority, projectId, assigneeId, dueDate } = req.body;

  const project = await Project.findById(projectId);
  if (!project) {
    return res.status(404).json({ message: 'Project not found' });
  }

  const task = new Task({
    title,
    description,
    priority,
    projectId,
    assigneeId,
    dueDate,
  });

  const createdTask = await task.save();
  const populatedTask = await Task.findById(createdTask._id).populate('assigneeId', 'name email').populate('projectId', 'name');
  
  // Emit to all clients in the project room
  req.io.to(projectId.toString()).emit('taskCreated', populatedTask);
  // Also emit a general update for dashboard stats
  req.io.emit('taskUpdated');
  
  res.status(201).json(populatedTask);
};

export const getTasks = async (req, res) => {
  const { projectId, assigneeId } = req.query;
  
  let query = {};
  if (projectId) {
    query.projectId = projectId;
  } else if (assigneeId) {
    query.assigneeId = assigneeId;
  } else {
    // If no project specified, get tasks for current user if Member, or all if Admin
    if (req.user.role === 'Member') {
      query.assigneeId = req.user._id;
    }
  }

  const tasks = await Task.find(query)
    .populate('assigneeId', 'name email')
    .populate('projectId', 'name')
    // We sort by dueDate and then priority in frontend, or do simple sort here
    .sort({ dueDate: 1 });
    
  res.json(tasks);
};

export const updateTaskStatus = async (req, res) => {
  const { title, description, status, priority, assigneeId, dueDate } = req.body;

  const task = await Task.findById(req.params.id);

  if (task) {
    // RBAC: Any authenticated user can update, but Members can only update their own tasks
    if (req.user.role === 'Member' && task.assigneeId?.toString() !== req.user._id.toString()) {
       return res.status(403).json({ message: 'Cannot update tasks assigned to other members' });
    }

    if (title) task.title = title;
    if (description !== undefined) task.description = description;
    if (status) task.status = status;
    if (priority) task.priority = priority;
    if (assigneeId !== undefined) task.assigneeId = assigneeId || null;
    if (dueDate !== undefined) task.dueDate = dueDate || null;

    const updatedTask = await task.save();
    const populatedTask = await Task.findById(updatedTask._id).populate('assigneeId', 'name email').populate('projectId', 'name');
    
    // Emit to project room
    req.io.to(task.projectId.toString()).emit('taskUpdated', populatedTask);
    req.io.emit('taskUpdated'); // update global stats
    
    res.json(populatedTask);
  } else {
    res.status(404).json({ message: 'Task not found' });
  }
};

export const deleteTask = async (req, res) => {
  const task = await Task.findById(req.params.id);

  if (task) {
    await Task.deleteOne({ _id: task._id });
    
    req.io.to(task.projectId.toString()).emit('taskDeleted', task._id);
    req.io.emit('taskUpdated'); // update global stats

    res.json({ message: 'Task removed' });
  } else {
    res.status(404).json({ message: 'Task not found' });
  }
};
