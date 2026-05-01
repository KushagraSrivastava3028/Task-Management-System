import React, { useContext } from 'react';
import { Navigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import Sidebar from '../components/Sidebar';
import TaskBoard from '../components/TaskBoard';

const Dashboard = () => {
  const { user, loading } = useContext(AuthContext);

  if (loading) return <div style={{ padding: '40px' }}>Loading...</div>;
  if (!user) return <Navigate to="/login" />;

  return (
    <div className="app-container">
      <Sidebar />
      <main className="main-content">
        <header style={{ padding: '20px 24px', borderBottom: '1px solid var(--border-color)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', backgroundColor: '#ffffff' }}>
          <div>
            <h1 className="text-h1">Project Alpha</h1>
            <p className="text-small" style={{ marginTop: '4px' }}>Main engineering project</p>
          </div>
          <div style={{ display: 'flex', gap: '12px' }}>
            <button className="btn btn-secondary">Filter</button>
            <button className="btn btn-primary">New Task</button>
          </div>
        </header>
        
        <div style={{ flex: 1, backgroundColor: '#f9fafb', overflowX: 'auto' }}>
          <TaskBoard />
        </div>
      </main>
    </div>
  );
};

export default Dashboard;
