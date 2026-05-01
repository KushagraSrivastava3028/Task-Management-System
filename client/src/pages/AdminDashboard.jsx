import React, { useState, useEffect, useContext } from 'react';
import { api } from '../context/AuthContext';
import Sidebar from '../components/Sidebar';
import { io } from 'socket.io-client';
import { Link } from 'react-router-dom';
import { isBefore, startOfToday, parseISO } from 'date-fns';
import CreateProjectModal from '../components/CreateProjectModal';
import TasksListModal from '../components/TasksListModal';
import { Trash2 } from 'lucide-react';

const AdminDashboard = () => {
  const [stats, setStats] = useState({ total: 0, done: 0, inProgress: 0, overdue: 0 });
  const [projects, setProjects] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [activeStatFilter, setActiveStatFilter] = useState('Total');
  const [isTasksListModalOpen, setIsTasksListModalOpen] = useState(false);
  
  const handleStatClick = (filter) => {
    setActiveStatFilter(filter);
    setIsTasksListModalOpen(true);
  };

  const handleDeleteProject = async (id, name) => {
    if (!window.confirm(`Are you sure you want to delete "${name}"? This will also delete all its tasks.`)) return;
    try {
      await api.delete(`/projects/${id}`);
      fetchDashboardData();
    } catch (error) {
      console.error(error);
      alert('Failed to delete project');
    }
  };

  const fetchDashboardData = async () => {
    try {
      const [statsRes, projectsRes] = await Promise.all([
        api.get('/dashboard'),
        api.get('/projects')
      ]);
      setStats(statsRes.data);
      setProjects(projectsRes.data);
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    }
  };

  useEffect(() => {
    fetchDashboardData();

    const socket = io('http://localhost:5000');
    socket.on('taskUpdated', fetchDashboardData);
    socket.on('projectUpdated', fetchDashboardData);

    return () => socket.disconnect();
  }, []);

  const today = startOfToday();

  return (
    <div className="app-container">
      <Sidebar />
      <main className="main-content" style={{ padding: '32px' }}>
        <header style={{ marginBottom: '32px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <h1 className="text-h1">Admin Dashboard</h1>
            <p className="text-body" style={{ marginTop: '4px' }}>Overview of your workspace</p>
          </div>
        </header>
        
        {/* Stats Row */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '20px', marginBottom: '32px' }}>
          <div className="glass-panel" style={{ padding: '20px', borderRadius: '12px', cursor: 'pointer', transition: 'transform 0.2s' }} onClick={() => handleStatClick('Total')}>
            <div style={{ fontSize: '14px', color: '#6b7280', fontWeight: 500, marginBottom: '8px' }}>Total Tasks</div>
            <div style={{ fontSize: '32px', fontWeight: 700, color: '#111827' }}>{stats.total}</div>
          </div>
          <div className="glass-panel" style={{ padding: '20px', borderRadius: '12px', cursor: 'pointer', transition: 'transform 0.2s' }} onClick={() => handleStatClick('In Progress')}>
            <div style={{ fontSize: '14px', color: '#6b7280', fontWeight: 500, marginBottom: '8px' }}>In Progress</div>
            <div style={{ fontSize: '32px', fontWeight: 700, color: '#3b82f6' }}>{stats.inProgress}</div>
          </div>
          <div className="glass-panel" style={{ padding: '20px', borderRadius: '12px', cursor: 'pointer', transition: 'transform 0.2s' }} onClick={() => handleStatClick('Done')}>
            <div style={{ fontSize: '14px', color: '#6b7280', fontWeight: 500, marginBottom: '8px' }}>Completed</div>
            <div style={{ fontSize: '32px', fontWeight: 700, color: '#10b981' }}>{stats.done}</div>
          </div>
          <div className="glass-panel" style={{ padding: '20px', borderRadius: '12px', borderLeft: '4px solid #ef4444', cursor: 'pointer', transition: 'transform 0.2s' }} onClick={() => handleStatClick('Overdue')}>
            <div style={{ fontSize: '14px', color: '#6b7280', fontWeight: 500, marginBottom: '8px' }}>Overdue</div>
            <div style={{ fontSize: '32px', fontWeight: 700, color: '#ef4444' }}>{stats.overdue}</div>
          </div>
        </div>

        {/* Projects Section */}
        <div style={{ marginBottom: '32px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
            <h2 className="text-h2">Projects</h2>
            <button className="btn btn-primary" onClick={() => setIsModalOpen(true)}>+ New Project</button>
          </div>
          
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '20px' }}>
            {projects.map(project => {
              const isOverdue = project.dueDate && isBefore(parseISO(project.dueDate), today) && project.progress < 100;
              return (
                <Link to={`/project/${project._id}`} key={project._id} className="glass-panel" style={{ padding: '20px', borderRadius: '12px', display: 'block', textDecoration: 'none', position: 'relative' }}>
                  {isOverdue && (
                    <span style={{ position: 'absolute', top: '12px', right: '12px', backgroundColor: '#fee2e2', color: '#ef4444', fontSize: '12px', padding: '2px 8px', borderRadius: '12px', fontWeight: 600 }}>
                      OVERDUE
                    </span>
                  )}
                  <h3 style={{ fontSize: '16px', fontWeight: 600, color: '#111827', marginBottom: '4px' }}>{project.name}</h3>
                  <div style={{ fontSize: '13px', color: '#6b7280', marginBottom: '16px' }}>
                    {project.dueDate ? `Due ${new Date(project.dueDate).toLocaleDateString()}` : 'No due date'}
                  </div>
                  
                  <div style={{ marginBottom: '16px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', color: '#4b5563', marginBottom: '4px' }}>
                      <span>Progress</span>
                      <span style={{ fontWeight: 600 }}>{project.progress}%</span>
                    </div>
                    <div style={{ height: '8px', backgroundColor: '#e5e7eb', borderRadius: '4px', overflow: 'hidden' }}>
                      <div style={{ width: `${project.progress}%`, height: '100%', backgroundColor: project.progress === 100 ? '#10b981' : '#3b82f6', transition: 'width 0.3s ease' }} />
                    </div>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <div style={{ fontSize: '13px', color: '#6b7280' }}>{project.totalTasks} tasks</div>
                    <div style={{ display: 'flex', flexDirection: 'row-reverse' }}>
                      {project.members.slice(0, 3).map((m, i) => (
                        <div key={m._id} style={{ width: '28px', height: '28px', borderRadius: '50%', backgroundColor: '#dbeafe', color: '#1d4ed8', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '12px', fontWeight: 600, border: '2px solid white', marginLeft: '-8px' }}>
                          {m.name.charAt(0)}
                        </div>
                      ))}
                      {project.members.length > 3 && (
                        <div style={{ width: '28px', height: '28px', borderRadius: '50%', backgroundColor: '#f3f4f6', color: '#4b5563', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '12px', fontWeight: 600, border: '2px solid white', marginLeft: '-8px' }}>
                          +{project.members.length - 3}
                        </div>
                      )}
                    </div>
                  </div>
                  
                  {project.progress === 100 && (
                    <button 
                      onClick={(e) => { e.preventDefault(); e.stopPropagation(); handleDeleteProject(project._id, project.name); }}
                      style={{ position: 'absolute', bottom: '20px', right: '20px', background: '#fee2e2', color: '#ef4444', border: 'none', borderRadius: '8px', padding: '6px 12px', fontSize: '12px', fontWeight: 600, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px', zIndex: 10 }}
                    >
                      <Trash2 size={14} /> Delete
                    </button>
                  )}
                </Link>
              );
            })}
          </div>
        </div>

      </main>

      <CreateProjectModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        onSuccess={fetchDashboardData} 
      />

      <TasksListModal
        isOpen={isTasksListModalOpen}
        onClose={() => {
          setIsTasksListModalOpen(false);
          fetchDashboardData();
        }}
        filterType={activeStatFilter}
      />
    </div>
  );
};

export default AdminDashboard;
