import React, { useState, useEffect, useContext } from 'react';
import { api } from '../context/AuthContext';
import Sidebar from '../components/Sidebar';
import { io } from 'socket.io-client';
import { isBefore, startOfToday, parseISO } from 'date-fns';
import { CheckCircle2, Circle } from 'lucide-react';

const MemberDashboard = () => {
  const [stats, setStats] = useState({ total: 0, done: 0, inProgress: 0 });
  const [tasks, setTasks] = useState([]);
  const [projects, setProjects] = useState([]);
  
  const fetchDashboardData = async () => {
    try {
      const [statsRes, tasksRes, projectsRes] = await Promise.all([
        api.get('/dashboard'),
        api.get('/tasks'),
        api.get('/projects')
      ]);
      setStats(statsRes.data);
      
      // Sort tasks: Overdue first, then others, Done last
      const today = startOfToday();
      const sortedTasks = tasksRes.data.sort((a, b) => {
        if (a.status === 'Done' && b.status !== 'Done') return 1;
        if (b.status === 'Done' && a.status !== 'Done') return -1;
        
        const aOverdue = a.dueDate && isBefore(parseISO(a.dueDate), today) && a.status !== 'Done';
        const bOverdue = b.dueDate && isBefore(parseISO(b.dueDate), today) && b.status !== 'Done';
        
        if (aOverdue && !bOverdue) return -1;
        if (!aOverdue && bOverdue) return 1;
        
        return 0;
      });
      setTasks(sortedTasks);
      setProjects(projectsRes.data);
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    }
  };

  useEffect(() => {
    fetchDashboardData();

    const socket = io('http://localhost:5000');
    socket.on('taskUpdated', fetchDashboardData);

    return () => socket.disconnect();
  }, []);

  const toggleTaskStatus = async (task) => {
    const newStatus = task.status === 'Done' ? 'Todo' : 'Done';
    try {
      await api.patch(`/tasks/${task._id}/status`, { status: newStatus });
      // Socket event will trigger re-fetch and re-sort
    } catch (error) {
      console.error('Error updating task:', error);
    }
  };

  const today = startOfToday();

  return (
    <div className="app-container">
      <Sidebar />
      <main className="main-content" style={{ padding: '32px' }}>
        <header style={{ marginBottom: '32px' }}>
          <h1 className="text-h1">My Dashboard</h1>
          <p className="text-body" style={{ marginTop: '4px' }}>Here's what you need to work on.</p>
        </header>
        
        {/* Stats Row */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '20px', marginBottom: '32px' }}>
          <div className="glass-panel" style={{ padding: '20px', borderRadius: '12px' }}>
            <div style={{ fontSize: '14px', color: '#6b7280', fontWeight: 500, marginBottom: '8px' }}>My Tasks</div>
            <div style={{ fontSize: '32px', fontWeight: 700, color: '#111827' }}>{stats.total}</div>
          </div>
          <div className="glass-panel" style={{ padding: '20px', borderRadius: '12px' }}>
            <div style={{ fontSize: '14px', color: '#6b7280', fontWeight: 500, marginBottom: '8px' }}>In Progress</div>
            <div style={{ fontSize: '32px', fontWeight: 700, color: '#3b82f6' }}>{stats.inProgress}</div>
          </div>
          <div className="glass-panel" style={{ padding: '20px', borderRadius: '12px' }}>
            <div style={{ fontSize: '14px', color: '#6b7280', fontWeight: 500, marginBottom: '8px' }}>Completed</div>
            <div style={{ fontSize: '32px', fontWeight: 700, color: '#10b981' }}>{stats.done}</div>
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '32px' }}>
          {/* My Tasks List */}
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <h2 className="text-h2">My Tasks</h2>
            </div>
            <div className="glass-panel" style={{ borderRadius: '12px', overflow: 'hidden' }}>
              {tasks.length === 0 ? (
                <div style={{ padding: '32px', textAlign: 'center', color: '#6b7280' }}>No tasks assigned to you.</div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column' }}>
                  {tasks.map((task, index) => {
                    const isDone = task.status === 'Done';
                    const isOverdue = task.dueDate && isBefore(parseISO(task.dueDate), today) && !isDone;
                    
                    return (
                      <div key={task._id} style={{ 
                        display: 'flex', alignItems: 'center', gap: '16px', padding: '16px 20px', 
                        borderBottom: index < tasks.length - 1 ? '1px solid #e5e7eb' : 'none',
                        backgroundColor: isDone ? '#f9fafb' : isOverdue ? '#fef2f2' : 'white',
                        transition: 'background-color 0.2s'
                      }}>
                        <button onClick={() => toggleTaskStatus(task)} style={{ color: isDone ? '#10b981' : '#9ca3af' }}>
                          {isDone ? <CheckCircle2 size={24} /> : <Circle size={24} />}
                        </button>
                        
                        <div style={{ flex: 1 }}>
                          <div style={{ 
                            fontSize: '15px', fontWeight: 500, color: isDone ? '#9ca3af' : '#111827',
                            textDecoration: isDone ? 'line-through' : 'none'
                          }}>
                            {task.title}
                          </div>
                          <div style={{ fontSize: '13px', color: '#6b7280', display: 'flex', gap: '12px', marginTop: '4px' }}>
                            <span>{task.projectId?.name || 'Unknown Project'}</span>
                            <span style={{ color: isOverdue ? '#ef4444' : 'inherit', fontWeight: isOverdue ? 600 : 400 }}>
                              {task.dueDate ? `Due ${new Date(task.dueDate).toLocaleDateString()}` : 'No due date'}
                            </span>
                          </div>
                        </div>
                        
                        {isDone && <span className="badge badge-done">Done</span>}
                        {isOverdue && <span className="badge" style={{ backgroundColor: '#fee2e2', color: '#ef4444' }}>Overdue</span>}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          {/* My Projects */}
          <div>
             <h2 className="text-h2" style={{ marginBottom: '16px' }}>My Projects</h2>
             <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
               {projects.map(project => (
                 <div key={project._id} className="glass-panel" style={{ padding: '16px', borderRadius: '12px' }}>
                   <h3 style={{ fontSize: '15px', fontWeight: 600, color: '#111827', marginBottom: '12px' }}>{project.name}</h3>
                   <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', color: '#4b5563', marginBottom: '4px' }}>
                      <span>Progress</span>
                      <span style={{ fontWeight: 600 }}>{project.progress}%</span>
                    </div>
                    <div style={{ height: '6px', backgroundColor: '#e5e7eb', borderRadius: '3px', overflow: 'hidden' }}>
                      <div style={{ width: `${project.progress}%`, height: '100%', backgroundColor: '#3b82f6' }} />
                    </div>
                 </div>
               ))}
               {projects.length === 0 && (
                 <div style={{ color: '#6b7280', fontSize: '14px' }}>You are not assigned to any projects.</div>
               )}
             </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default MemberDashboard;
