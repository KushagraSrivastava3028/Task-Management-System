import React, { useState, useEffect } from 'react';
import { api } from '../context/AuthContext';
import { X, CheckCircle } from 'lucide-react';
import { isBefore, startOfToday, parseISO } from 'date-fns';
import EditTaskModal from './EditTaskModal';

const TasksListModal = ({ isOpen, onClose, filterType }) => {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedTask, setSelectedTask] = useState(null);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);

  const fetchTasks = async () => {
    try {
      setLoading(true);
      const { data } = await api.get('/tasks');
      setTasks(data);
    } catch (error) {
      console.error('Error fetching tasks:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen) {
      fetchTasks();
    }
  }, [isOpen]);

  const handleMarkAsDone = async (e, task) => {
    e.stopPropagation();
    try {
      await api.patch(`/tasks/${task._id}/status`, { status: 'Done' });
      fetchTasks(); // refresh list
    } catch (error) {
      console.error(error);
      alert('Failed to mark task as done');
    }
  };

  const today = startOfToday();

  const getFilteredTasks = () => {
    return tasks.filter(t => {
      if (filterType === 'Total') return true;
      if (filterType === 'In Progress') return t.status === 'In Progress';
      if (filterType === 'Done') return t.status === 'Done';
      if (filterType === 'Overdue') {
        if (t.status === 'Backlog') return true; // Request said backlog shown in overdue
        if (t.status === 'Done' || !t.dueDate) return false;
        return isBefore(parseISO(t.dueDate), today);
      }
      return true;
    });
  };

  const filteredTasks = getFilteredTasks();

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
      case 'Backlog': return '#f43f5e';
      default: return '#6b7280';
    }
  };

  if (!isOpen) return null;

  return (
    <div style={{
      position: 'fixed', top: 0, left: 0, width: '100%', height: '100%',
      backgroundColor: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(4px)',
      display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 900
    }}>
      <div style={{
        backgroundColor: '#f9fafb', borderRadius: '16px', width: '900px', maxWidth: '95%',
        maxHeight: '90vh', display: 'flex', flexDirection: 'column', boxShadow: '0 25px 50px -12px rgba(0,0,0,0.25)',
        position: 'relative'
      }}>
        <div style={{ padding: '24px', borderBottom: '1px solid #e5e7eb', display: 'flex', justifyContent: 'space-between', alignItems: 'center', backgroundColor: '#fff', borderTopLeftRadius: '16px', borderTopRightRadius: '16px' }}>
          <h2 style={{ fontSize: '20px', fontWeight: 700, color: '#111827' }}>
            {filterType === 'Total' ? 'All Tasks' : `${filterType} Tasks`} 
            <span style={{ marginLeft: '12px', fontSize: '14px', backgroundColor: '#e5e7eb', padding: '4px 10px', borderRadius: '20px', fontWeight: 600, color: '#4b5563' }}>
              {filteredTasks.length}
            </span>
          </h2>
          <button 
            onClick={onClose} 
            style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#6b7280' }}
          >
            <X size={24} />
          </button>
        </div>

        <div style={{ padding: '24px', overflowY: 'auto', flex: 1 }}>
          {loading ? (
            <div style={{ textAlign: 'center', padding: '40px', color: '#6b7280' }}>Loading tasks...</div>
          ) : filteredTasks.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '40px', color: '#6b7280' }}>No tasks found for this filter.</div>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '20px' }}>
              {filteredTasks.map(task => {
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
                      borderLeft: isOverdue || task.status === 'Backlog' ? '4px solid #ef4444' : '1px solid #e5e7eb',
                      backgroundColor: '#fff'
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
                          style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '12px', fontWeight: 600, color: '#10b981', background: '#ecfdf5', border: '1px solid #10b981', padding: '4px 8px', borderRadius: '6px', cursor: 'pointer' }}
                        >
                          <CheckCircle size={14} /> Done
                        </button>
                      )}
                    </div>
                    
                    <h3 style={{ fontSize: '15px', fontWeight: 600, color: '#111827', marginBottom: '8px', lineHeight: '1.4' }}>{task.title}</h3>
                    
                    {task.projectId && (
                      <div style={{ fontSize: '13px', color: '#6b7280', marginBottom: '16px' }}>
                        Project: <span style={{ color: '#374151', fontWeight: 500 }}>{task.projectId.name}</span>
                      </div>
                    )}

                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      {isOverdue || task.status === 'Backlog' ? (
                        <span style={{ fontSize: '12px', color: '#ef4444', fontWeight: 600 }}>{task.status === 'Backlog' ? 'Backlog' : 'Overdue'}</span>
                      ) : (
                        <span style={{ fontSize: '12px', color: '#6b7280' }}>
                          {task.dueDate ? `Due: ${new Date(task.dueDate).toLocaleDateString()}` : 'No due date'}
                        </span>
                      )}
                      
                      {task.assigneeId && (
                        <div style={{ width: '24px', height: '24px', borderRadius: '50%', backgroundColor: '#e5e7eb', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '10px', fontWeight: 600, color: '#4b5563' }} title={task.assigneeId.name}>
                          {task.assigneeId.name.charAt(0)}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <EditTaskModal 
          isOpen={isEditModalOpen} 
          onClose={() => {
            setIsEditModalOpen(false);
            fetchTasks(); // refresh list
          }} 
          task={selectedTask} 
        />
      </div>
    </div>
  );
};

export default TasksListModal;
