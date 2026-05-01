import Project from '../models/Project.js';
import Task from '../models/Task.js';

export const createProject = async (req, res) => {
  const { name, description, memberIds, dueDate } = req.body;

  const project = new Project({
    name,
    description,
    dueDate,
    ownerId: req.user._id,
    members: memberIds || [],
  });

  const createdProject = await project.save();
  // Emit to all users that a project was created to update dashboard stats
  req.io.emit('projectUpdated');
  
  res.status(201).json(createdProject);
};

export const getProjects = async (req, res) => {
  const isAdmin = req.user.role === 'Admin';
  
  // Admins see all projects, members see only their projects
  const query = isAdmin ? {} : { members: req.user._id };

  const projects = await Project.find(query)
    .populate('members', 'name email')
    .populate('ownerId', 'name email');
    
  // Calculate progress and tasks for each project
  const projectsWithStats = await Promise.all(projects.map(async (project) => {
    const tasks = await Task.find({ projectId: project._id });
    const totalTasks = tasks.length;
    const doneTasks = tasks.filter(t => t.status === 'Done').length;
    
    let progress = 0;
    if (totalTasks > 0) {
      progress = Math.round((doneTasks / totalTasks) * 100);
    }
    
    return {
      ...project.toObject(),
      totalTasks,
      doneTasks,
      progress
    };
  }));

  res.json(projectsWithStats);
};

export const getProjectById = async (req, res) => {
  const project = await Project.findById(req.params.id)
    .populate('members', 'name email')
    .populate('ownerId', 'name email');

  if (project) {
    // If user is Member, ensure they are in the members list
    if (req.user.role === 'Member') {
      const isMember = project.members.some(m => m._id.toString() === req.user._id.toString());
      if (!isMember) {
        return res.status(403).json({ message: 'Access denied to this project' });
      }
    }
    res.json(project);
  } else {
    res.status(404).json({ message: 'Project not found' });
  }
};

export const addMemberToProject = async (req, res) => {
  const { userId } = req.body;
  const project = await Project.findById(req.params.id);

  if (project) {
    if (!project.members.includes(userId)) {
      project.members.push(userId);
      await project.save();
      req.io.emit('projectUpdated');
    }
    const updatedProject = await Project.findById(project._id).populate('members', 'name email').populate('ownerId', 'name email');
    res.json(updatedProject);
  } else {
    res.status(404).json({ message: 'Project not found' });
  }
};

export const deleteProject = async (req, res) => {
  const project = await Project.findById(req.params.id);

  if (project) {
    await Project.deleteOne({ _id: project._id });
    await Task.deleteMany({ projectId: project._id });
    
    req.io.emit('projectUpdated');
    req.io.emit('taskUpdated'); // update global stats
    
    res.json({ message: 'Project removed' });
  } else {
    res.status(404).json({ message: 'Project not found' });
  }
};
