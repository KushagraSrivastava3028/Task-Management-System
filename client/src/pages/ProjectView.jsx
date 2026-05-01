import React, { useState, useEffect, useContext } from 'react';
import { useParams, Navigate } from 'react-router-dom';
import { api, AuthContext } from '../context/AuthContext';
import Sidebar from '../components/Sidebar';
import TaskBoard from '../components/TaskBoard';
import CreateTaskModal from '../components/CreateTaskModal';

const ProjectView = () => {
  const { id } = useParams();
  const [project, setProject] = useState(null);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('All');
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const { user } = useContext(AuthContext);

  useEffect(() => {
    const fetchProject = async () => {
      try {
        const { data } = await api.get(`/projects/${id}`);
        setProject(data);
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };
    fetchProject();
  }, [id]);

  if (loading) return <div className="app-container"><Sidebar /><main className="main-content" style={{ padding: '32px' }}>Loading project...</main></div>;
  if (!project) return <Navigate to="/" />;

  return (
    <div className="app-container">
      <Sidebar />
      <main className="main-content">
        <header style={{ padding: '20px 24px', borderBottom: '1px solid var(--border-color)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', backgroundColor: '#ffffff' }}>
          <div>
            <h1 className="text-h1">{project.name}</h1>
            <p className="text-small" style={{ marginTop: '4px' }}>{project.description || 'No description'}</p>
          </div>
          <div style={{ display: 'flex', gap: '12px' }}>
            <select 
              className="btn btn-secondary" 
              value={filter} 
              onChange={(e) => setFilter(e.target.value)}
              style={{ backgroundColor: 'white', borderColor: '#d1d5db', cursor: 'pointer' }}
            >
              <option value="All">All Tasks</option>
              <option value="Urgent">Urgent</option>
              <option value="High">High Priority</option>
              <option value="Medium">Medium Priority</option>
              <option value="Low">Low Priority</option>
              <option value="Backlog">Backlog</option>
            </select>
            {user.role === 'Admin' && <button className="btn btn-primary" onClick={() => setIsCreateModalOpen(true)}>+ New Task</button>}
          </div>
        </header>
        
        <div style={{ flex: 1, backgroundColor: '#f9fafb', overflowX: 'auto' }}>
          <TaskBoard projectId={id} filter={filter} />
        </div>
      </main>

      <CreateTaskModal 
        isOpen={isCreateModalOpen} 
        onClose={() => setIsCreateModalOpen(false)} 
        projectId={id} 
      />
    </div>
  );
};

export default ProjectView;
