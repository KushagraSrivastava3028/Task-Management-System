import React, { useState, useEffect, useContext } from 'react';
import { api, AuthContext } from '../context/AuthContext';
import Sidebar from '../components/Sidebar';
import EditTaskModal from '../components/EditTaskModal';
import { Link } from 'react-router-dom';
import { isBefore, startOfToday, parseISO } from 'date-fns';
import { CheckCircle } from 'lucide-react';

const MyTasks = () => {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const { user } = useContext(AuthContext);
  
  const [selectedTask, setSelectedTask] = useState(null);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);

  const fetchTasks = async () => {
    try {
      const { data } = await api.get(`/tasks?assigneeId=${user._id}`);
      setTasks(data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTasks();
  }, [user._id]);

  const handleMarkAsDone = async (e, task) => {
    e.stopPropagation();
    try {
      await api.patch(`/tasks/${task._id}/status`, { status: 'Done' });
      fetchTasks();
    } catch (error) {
      console.error(error);
      alert('Failed to mark task as done');
    }
  };

  const getPriorityColor = (priority) => {
    switch(priority) {
      case 'Urgent': return '#ef4444';
      case 'High': return '#f59e0b';
      case 'Medium': return '#3b82f6';
      default: return '#6b7280';
    }
  };

  const getStatusColor = (status) => {
    switch(status) {
      case 'Done': return '#10b981';
      case 'In Progress': return '#3b82f6';
      case 'In Review': return '#8b5cf6';
      default: return '#6b7280';
    }
  };

  const today = startOfToday();

  return (
    <div className="app-container">
      <Sidebar />
      <main className="main-content" style={{ padding: '32px' }}>
        <header style={{ marginBottom: '32px' }}>
          <h1 className="text-h1">My Tasks</h1>
          <p className="text-body" style={{ marginTop: '4px' }}>Tasks assigned to you across all projects</p>
        </header>

        {loading ? (
          <div>Loading tasks...</div>
        ) : tasks.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '40px', color: '#6b7280' }}>You have no assigned tasks.</div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '20px' }}>
            {tasks.map(task => {
              const isOverdue = task.dueDate && isBefore(parseISO(task.dueDate), today) && task.status !== 'Done';
              return (
                <div 
                  key={task._id} 
                  className="glass-panel" 
                  onClick={() => {
                    setSelectedTask(task);
                    setIsEditModalOpen(true);
                  }}
                  style={{ 
                    padding: '20px', 
                    borderRadius: '12px', 
                    cursor: 'pointer',
                    borderLeft: isOverdue ? '4px solid #ef4444' : '1px solid var(--border-color)',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' }}>
                    <div style={{ display: 'flex', gap: '8px' }}>
                      <span style={{ fontSize: '12px', fontWeight: 600, color: getPriorityColor(task.priority), backgroundColor: `${getPriorityColor(task.priority)}1a`, padding: '2px 8px', borderRadius: '4px' }}>
                        {task.priority}
                      </span>
                      <span style={{ fontSize: '12px', fontWeight: 600, color: getStatusColor(task.status), backgroundColor: `${getStatusColor(task.status)}1a`, padding: '2px 8px', borderRadius: '4px' }}>
                        {task.status}
                      </span>
                    </div>
                    {task.status !== 'Done' && (
                      <button 
                        onClick={(e) => handleMarkAsDone(e, task)}
                        style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '12px', fontWeight: 600, color: '#10b981', background: '#ecfdf5', border: '1px solid #10b981', padding: '4px 8px', borderRadius: '6px', cursor: 'pointer', transition: 'all 0.2s' }}
                      >
                        <CheckCircle size={14} /> Done
                      </button>
                    )}
                  </div>
                  
                  <h3 style={{ fontSize: '16px', fontWeight: 600, color: '#111827', marginBottom: '8px' }}>{task.title}</h3>
                  
                  {task.projectId && (
                    <div style={{ fontSize: '13px', color: '#6b7280', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '4px' }}>
                      Project: <Link to={`/project/${task.projectId._id}`} onClick={e => e.stopPropagation()} style={{ color: '#3b82f6', textDecoration: 'none', fontWeight: 500 }}>{task.projectId.name}</Link>
                    </div>
                  )}

                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    {isOverdue ? (
                      <span style={{ fontSize: '12px', color: '#ef4444', fontWeight: 600 }}>Overdue</span>
                    ) : (
                      <span style={{ fontSize: '12px', color: '#6b7280' }}>
                        {task.dueDate ? `Due: ${new Date(task.dueDate).toLocaleDateString()}` : 'No due date'}
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        <EditTaskModal 
          isOpen={isEditModalOpen} 
          onClose={() => {
            setIsEditModalOpen(false);
            fetchTasks(); // refresh after edit
          }} 
          task={selectedTask} 
        />
      </main>
    </div>
  );
};

export default MyTasks;
