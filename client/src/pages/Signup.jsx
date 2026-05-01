import React, { useState, useContext } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { CheckCircle2 } from 'lucide-react';

const Signup = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('Member');
  const [error, setError] = useState('');
  const { signup } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await signup(name, email, password, role);
      navigate('/');
    } catch (err) {
      setError(err);
    }
  };

  return (
    <div style={{ display: 'flex', height: '100vh', backgroundColor: '#fafafa' }}>
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center' }}>
        <div className="glass-panel" style={{ padding: '40px', width: '400px', borderRadius: '16px' }}>
          <div style={{ marginBottom: '32px', textAlign: 'center' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', marginBottom: '8px' }}>
              <CheckCircle2 color="#3b82f6" size={32} />
              <h1 className="text-h1">TaskFlow</h1>
            </div>
            <p className="text-body">Create your account to get started.</p>
          </div>

          {error && (
            <div style={{ padding: '12px', backgroundColor: '#fef2f2', color: '#ef4444', borderRadius: '8px', marginBottom: '20px', fontSize: '14px' }}>
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div>
              <label style={{ display: 'block', fontSize: '14px', fontWeight: 500, marginBottom: '6px' }}>Full Name</label>
              <input
                type="text"
                className="input-field"
                placeholder="John Doe"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '14px', fontWeight: 500, marginBottom: '6px' }}>Email</label>
              <input
                type="email"
                className="input-field"
                placeholder="Enter your email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '14px', fontWeight: 500, marginBottom: '6px' }}>Password</label>
              <input
                type="password"
                className="input-field"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '14px', fontWeight: 500, marginBottom: '6px' }}>Role</label>
              <select 
                className="input-field" 
                value={role} 
                onChange={(e) => setRole(e.target.value)}
                style={{ backgroundColor: 'white' }}
              >
                <option value="Admin">Admin (Workspace Owner)</option>
                <option value="Member">Member (Team Member)</option>
              </select>
            </div>

            <button type="submit" className="btn btn-primary" style={{ marginTop: '8px', padding: '12px' }}>
              Sign Up
            </button>
            
            <div style={{ textAlign: 'center', fontSize: '14px', color: '#6b7280', marginTop: '8px' }}>
              Already have an account? <Link to="/login" style={{ color: '#3b82f6', fontWeight: 500 }}>Sign in</Link>
            </div>
          </form>
        </div>
      </div>
      <div style={{ flex: 1, backgroundColor: '#0f172a', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', padding: '40px', color: 'white' }}>
        <h2 style={{ fontSize: '32px', fontWeight: 600, marginBottom: '16px', maxWidth: '400px', lineHeight: 1.2 }}>
          Join your team today.
        </h2>
        <p style={{ color: '#94a3b8', maxWidth: '400px', lineHeight: 1.5 }}>
          Experience a new way to collaborate with full transparency, robust access controls, and real-time updates.
        </p>
      </div>
    </div>
  );
};

export default Signup;
