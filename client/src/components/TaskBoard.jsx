import React, { useState, useEffect, useContext } from 'react';
import { DragDropContext, Droppable, Draggable } from '@hello-pangea/dnd';
import { Plus, MoreHorizontal } from 'lucide-react';
import { api, AuthContext } from '../context/AuthContext';
import { io } from 'socket.io-client';
import { isBefore, startOfToday, parseISO } from 'date-fns';
import EditTaskModal from './EditTaskModal';

const statuses = ['Backlog', 'Todo', 'In Progress', 'In Review', 'Done'];

const TaskBoard = ({ projectId, filter = 'All' }) => {
  const [tasks, setTasks] = useState([]);
  const [selectedTask, setSelectedTask] = useState(null);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const { user } = useContext(AuthContext);

  const fetchTasks = async () => {
    try {
      const { data } = await api.get(`/tasks?projectId=${projectId}`);
      setTasks(data);
    } catch (error) {
      console.error(error);
    }
  };

  useEffect(() => {
    fetchTasks();
    const socket = io('http://localhost:5000');
    socket.emit('joinProject', projectId);
    
    socket.on('taskUpdated', fetchTasks);
    socket.on('taskCreated', fetchTasks);
    socket.on('taskDeleted', fetchTasks);

    return () => socket.disconnect();
  }, [projectId]);

  const onDragEnd = async (result) => {
    const { source, destination, draggableId } = result;

    if (!destination) return;
    if (source.droppableId === destination.droppableId && source.index === destination.index) return;

    // Optimistic UI update
    const newStatus = destination.droppableId;
    setTasks(prev => prev.map(t => t._id === draggableId ? { ...t, status: newStatus } : t));

    try {
      await api.patch(`/tasks/${draggableId}/status`, { status: newStatus });
    } catch (error) {
      console.error(error);
      fetchTasks(); // Revert on failure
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

  const today = startOfToday();

  const filteredTasks = tasks.filter(t => {
    if (filter === 'All') return true;
    if (filter === 'Backlog') return t.status === 'Backlog';
    return t.priority === filter;
  });

  return (
    <DragDropContext onDragEnd={onDragEnd}>
      <div style={{ display: 'flex', gap: '20px', padding: '24px', overflowX: 'auto', height: '100%' }}>
        {statuses.map(status => (
          <div key={status} style={{ minWidth: '280px', width: '280px', display: 'flex', flexDirection: 'column' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <h3 style={{ fontSize: '14px', fontWeight: 600, color: '#374151' }}>{status}</h3>
                <span style={{ fontSize: '12px', backgroundColor: '#e5e7eb', color: '#4b5563', padding: '2px 6px', borderRadius: '12px', fontWeight: 500 }}>
                  {filteredTasks.filter(t => t.status === status).length}
                </span>
              </div>
              {user.role === 'Admin' && (
                <button style={{ color: '#9ca3af' }}><Plus size={16} /></button>
              )}
            </div>

            <Droppable droppableId={status}>
              {(provided) => (
                <div 
                  ref={provided.innerRef} 
                  {...provided.droppableProps}
                  style={{ display: 'flex', flexDirection: 'column', gap: '12px', flex: 1, minHeight: '150px' }}
                >
                  {filteredTasks.filter(t => t.status === status).map((task, index) => {
                    const isOverdue = task.dueDate && isBefore(parseISO(task.dueDate), today) && status !== 'Done';
                    return (
                      <Draggable key={task._id} draggableId={task._id} index={index}>
                        {(provided, snapshot) => (
                          <div 
                            ref={provided.innerRef}
                            {...provided.draggableProps}
                            {...provided.dragHandleProps}
                            className="glass-panel" 
                            onClick={() => {
                              if (user.role === 'Admin') {
                                setSelectedTask(task);
                                setIsEditModalOpen(true);
                              }
                            }}
                            style={{ 
                              padding: '16px', borderRadius: '8px', backgroundColor: snapshot.isDragging ? '#f3f4f6' : 'white',
                              borderLeft: isOverdue ? '4px solid #ef4444' : '1px solid var(--border-color)',
                              cursor: user.role === 'Admin' ? 'pointer' : 'grab',
                              ...provided.draggableProps.style 
                            }}
                          >
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '8px' }}>
                              <span style={{ fontSize: '12px', fontWeight: 600, color: getPriorityColor(task.priority), backgroundColor: `${getPriorityColor(task.priority)}1a`, padding: '2px 8px', borderRadius: '4px' }}>
                                {task.priority}
                              </span>
                            </div>
                            <h4 style={{ fontSize: '14px', fontWeight: 500, color: '#111827', marginBottom: '16px', lineHeight: 1.4 }}>
                              {task.title}
                            </h4>
                            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                               {isOverdue ? (
                                  <span style={{ fontSize: '11px', color: '#ef4444', fontWeight: 600 }}>Overdue</span>
                               ) : (
                                  <span style={{ fontSize: '11px', color: '#9ca3af' }}>{task.dueDate ? new Date(task.dueDate).toLocaleDateString() : ''}</span>
                               )}
                              {task.assigneeId && (
                                <div style={{ width: '24px', height: '24px', borderRadius: '50%', backgroundColor: '#e5e7eb', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '10px', fontWeight: 600, color: '#4b5563' }} title={task.assigneeId.name}>
                                  {task.assigneeId.name.charAt(0)}
                                </div>
                              )}
                            </div>
                          </div>
                        )}
                      </Draggable>
                    );
                  })}
                  {provided.placeholder}
                </div>
              )}
            </Droppable>
          </div>
        ))}
      </div>
      
      <EditTaskModal 
        isOpen={isEditModalOpen} 
        onClose={() => setIsEditModalOpen(false)} 
        task={selectedTask} 
      />
    </DragDropContext>
  );
};

export default TaskBoard;
