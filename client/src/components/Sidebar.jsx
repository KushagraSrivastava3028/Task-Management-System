import React, { useContext } from 'react';
import { NavLink } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { CheckCircle2, LayoutDashboard, CheckSquare, Users, Settings, LogOut } from 'lucide-react';

const Sidebar = () => {
  const { user, logout } = useContext(AuthContext);

  const navItemStyle = {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    padding: '8px 12px',
    borderRadius: '6px',
    color: '#4b5563',
    fontWeight: 500,
    fontSize: '14px',
    transition: 'all 0.2s',
    textDecoration: 'none',
    marginBottom: '4px',
  };

  const activeStyle = {
    ...navItemStyle,
    backgroundColor: '#f3f4f6',
    color: '#111827',
  };

  return (
    <div style={{ width: '240px', borderRight: '1px solid var(--border-color)', display: 'flex', flexDirection: 'column', backgroundColor: '#f9fafb', padding: '20px' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '32px', padding: '0 12px' }}>
        <CheckCircle2 color="#3b82f6" size={24} />
        <span style={{ fontSize: '18px', fontWeight: 600 }}>TaskFlow</span>
      </div>

      <nav style={{ flex: 1 }}>
        <div style={{ marginBottom: '24px' }}>
          <div style={{ fontSize: '11px', fontWeight: 600, color: '#9ca3af', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '12px', padding: '0 12px' }}>
            Menu
          </div>
          <NavLink to="/" style={({ isActive }) => (isActive ? activeStyle : navItemStyle)}>
            <LayoutDashboard size={18} /> Dashboard
          </NavLink>
          <NavLink to="/tasks" style={({ isActive }) => (isActive ? activeStyle : navItemStyle)}>
            <CheckSquare size={18} /> My Tasks
          </NavLink>
          <NavLink to="/team" style={({ isActive }) => (isActive ? activeStyle : navItemStyle)}>
            <Users size={18} /> Team
          </NavLink>
        </div>
      </nav>

      <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: '20px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '8px 12px', marginBottom: '12px' }}>
          <div style={{ width: '32px', height: '32px', borderRadius: '50%', backgroundColor: '#e5e7eb', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 600, color: '#4b5563' }}>
            {user?.name?.charAt(0)}
          </div>
          <div style={{ flex: 1, overflow: 'hidden' }}>
            <div style={{ fontSize: '14px', fontWeight: 600, whiteSpace: 'nowrap', textOverflow: 'ellipsis', overflow: 'hidden' }}>{user?.name}</div>
            <div style={{ fontSize: '12px', color: '#6b7280' }}>{user?.role}</div>
          </div>
        </div>
        <button onClick={logout} style={{ ...navItemStyle, width: '100%', justifyContent: 'flex-start', cursor: 'pointer' }}>
          <LogOut size={18} /> Logout
        </button>
      </div>
    </div>
  );
};

export default Sidebar;
