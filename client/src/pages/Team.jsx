import React, { useState, useEffect, useContext } from 'react';
import { api, AuthContext } from '../context/AuthContext';
import Sidebar from '../components/Sidebar';
import { Users, UserPlus, X } from 'lucide-react';

const AddMemberModal = ({ isOpen, onClose, projectId, onAdded }) => {
  const [users, setUsers] = useState([]);
  const [selectedUserId, setSelectedUserId] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (isOpen) {
      api.get('/users').then(res => setUsers(res.data)).catch(console.error);
    }
  }, [isOpen]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!selectedUserId) return;
    
    setLoading(true);
    setError(null);
    try {
      await api.post(`/projects/${projectId}/members`, { userId: selectedUserId });
      onAdded();
      onClose();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to add member');
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
      <div style={{ backgroundColor: 'white', padding: '24px', borderRadius: '12px', width: '400px', position: 'relative' }}>
        <button onClick={onClose} style={{ position: 'absolute', top: '16px', right: '16px', background: 'none', border: 'none', cursor: 'pointer' }}><X size={20} /></button>
        <h3 style={{ fontSize: '18px', fontWeight: 600, marginBottom: '16px' }}>Add Member to Project</h3>
        {error && <div style={{ color: 'red', marginBottom: '12px', fontSize: '14px' }}>{error}</div>}
        <form onSubmit={handleSubmit}>
          <select 
            value={selectedUserId} 
            onChange={e => setSelectedUserId(e.target.value)}
            style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #d1d5db', marginBottom: '16px' }}
            required
          >
            <option value="">Select a user...</option>
            {users.map(u => (
              <option key={u._id} value={u._id}>{u.name} ({u.email})</option>
            ))}
          </select>
          <button type="submit" disabled={loading} style={{ width: '100%', padding: '10px', backgroundColor: '#3b82f6', color: 'white', border: 'none', borderRadius: '8px', cursor: loading ? 'not-allowed' : 'pointer' }}>
            {loading ? 'Adding...' : 'Add Member'}
          </button>
        </form>
      </div>
    </div>
  );
};

const Team = () => {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedProjectId, setSelectedProjectId] = useState(null);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const { user } = useContext(AuthContext);

  const fetchProjects = async () => {
    try {
      const { data } = await api.get('/projects');
      setProjects(data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProjects();
  }, []);

  return (
    <div className="app-container">
      <Sidebar />
      <main className="main-content" style={{ padding: '32px' }}>
        <header style={{ marginBottom: '32px' }}>
          <h1 className="text-h1">Team</h1>
          <p className="text-body" style={{ marginTop: '4px' }}>View teams by project</p>
        </header>

        {loading ? (
          <div>Loading projects...</div>
        ) : projects.length === 0 ? (
          <div style={{ color: '#6b7280' }}>No projects found.</div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            {projects.map(project => (
              <div key={project._id} className="glass-panel" style={{ padding: '24px', borderRadius: '12px' }}>
                <div 
                  style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', cursor: 'pointer' }}
                  onClick={() => setSelectedProjectId(selectedProjectId === project._id ? null : project._id)}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <div style={{ width: '40px', height: '40px', borderRadius: '8px', backgroundColor: '#eff6ff', color: '#3b82f6', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <Users size={20} />
                    </div>
                    <div>
                      <h2 style={{ fontSize: '18px', fontWeight: 600, color: '#111827' }}>{project.name}</h2>
                      <div style={{ fontSize: '14px', color: '#6b7280' }}>{project.members.length + 1} members</div>
                    </div>
                  </div>
                  <div>
                    <span style={{ fontSize: '14px', color: '#3b82f6', fontWeight: 500 }}>
                      {selectedProjectId === project._id ? 'Hide Team' : 'View Team'}
                    </span>
                  </div>
                </div>

                {selectedProjectId === project._id && (
                  <div style={{ marginTop: '24px', borderTop: '1px solid #e5e7eb', paddingTop: '24px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                      <h3 style={{ fontSize: '16px', fontWeight: 600 }}>Project Members</h3>
                      {user.role === 'Admin' && (
                        <button 
                          onClick={() => setIsAddModalOpen(true)}
                          style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '13px', color: '#3b82f6', background: 'none', border: 'none', cursor: 'pointer', fontWeight: 500 }}
                        >
                          <UserPlus size={16} /> Add Member
                        </button>
                      )}
                    </div>
                    
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))', gap: '16px' }}>
                      {/* Owner */}
                      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '12px', border: '1px solid #e5e7eb', borderRadius: '8px', backgroundColor: '#f9fafb' }}>
                        <div style={{ width: '36px', height: '36px', borderRadius: '50%', backgroundColor: '#dbeafe', color: '#1d4ed8', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 600 }}>
                          {project.ownerId?.name?.charAt(0)}
                        </div>
                        <div>
                          <div style={{ fontSize: '14px', fontWeight: 600, color: '#111827' }}>{project.ownerId?.name}</div>
                          <div style={{ fontSize: '12px', color: '#6b7280' }}>Project Admin</div>
                        </div>
                      </div>

                      {/* Members */}
                      {project.members.map(member => (
                        <div key={member._id} style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '12px', border: '1px solid #e5e7eb', borderRadius: '8px' }}>
                          <div style={{ width: '36px', height: '36px', borderRadius: '50%', backgroundColor: '#f3f4f6', color: '#4b5563', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 600 }}>
                            {member.name.charAt(0)}
                          </div>
                          <div>
                            <div style={{ fontSize: '14px', fontWeight: 500, color: '#374151' }}>{member.name}</div>
                            <div style={{ fontSize: '12px', color: '#6b7280' }}>Member</div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        <AddMemberModal 
          isOpen={isAddModalOpen} 
          onClose={() => setIsAddModalOpen(false)}
          projectId={selectedProjectId}
          onAdded={fetchProjects}
        />
      </main>
    </div>
  );
};

export default Team;
