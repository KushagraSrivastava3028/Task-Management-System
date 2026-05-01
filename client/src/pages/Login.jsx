import React, { useState, useContext, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { CheckCircle2, UserCircle2 } from 'lucide-react';

const Login = () => {
  const [savedAccounts, setSavedAccounts] = useState([]);
  const [selectedAccount, setSelectedAccount] = useState(null);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  const [error, setError] = useState('');
  const { login } = useContext(AuthContext);
  const navigate = useNavigate();

  useEffect(() => {
    const accounts = JSON.parse(localStorage.getItem('savedAccounts') || '[]');
    setSavedAccounts(accounts);
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const loginEmail = selectedAccount ? selectedAccount.email : email;
      await login(loginEmail, password, rememberMe);
      navigate('/');
    } catch (err) {
      setError(err);
    }
  };

  const handleAccountSelect = (acc) => {
    setSelectedAccount(acc);
    setEmail(acc.email);
    setPassword('');
    setError('');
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
            <p className="text-body">Welcome back. Please sign in.</p>
          </div>

          {error && (
            <div style={{ padding: '12px', backgroundColor: '#fef2f2', color: '#ef4444', borderRadius: '8px', marginBottom: '20px', fontSize: '14px' }}>
              {error}
            </div>
          )}

          {!selectedAccount && savedAccounts.length > 0 && (
            <div style={{ marginBottom: '24px' }}>
              <p style={{ fontSize: '14px', fontWeight: 600, color: '#374151', marginBottom: '12px' }}>Saved accounts</p>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {savedAccounts.map((acc, idx) => (
                  <button 
                    key={idx} 
                    onClick={() => handleAccountSelect(acc)}
                    style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '12px', borderRadius: '8px', border: '1px solid #e5e7eb', backgroundColor: 'white', cursor: 'pointer', textAlign: 'left', transition: 'all 0.2s' }}
                    onMouseOver={(e) => e.currentTarget.style.backgroundColor = '#f9fafb'}
                    onMouseOut={(e) => e.currentTarget.style.backgroundColor = 'white'}
                  >
                    <UserCircle2 size={32} color="#9ca3af" />
                    <div>
                      <div style={{ fontSize: '14px', fontWeight: 600, color: '#111827' }}>{acc.name}</div>
                      <div style={{ fontSize: '12px', color: '#6b7280' }}>{acc.email}</div>
                    </div>
                    <div style={{ marginLeft: 'auto', fontSize: '12px', padding: '2px 8px', backgroundColor: '#f3f4f6', borderRadius: '12px', color: '#4b5563', fontWeight: 500 }}>
                      {acc.role}
                    </div>
                  </button>
                ))}
              </div>
              <button 
                onClick={() => setSavedAccounts([])} 
                style={{ fontSize: '12px', color: '#3b82f6', marginTop: '12px', textDecoration: 'underline' }}
              >
                Use another account
              </button>
            </div>
          )}

          {(selectedAccount || savedAccounts.length === 0) && (
            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              {selectedAccount ? (
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '12px', backgroundColor: '#f3f4f6', borderRadius: '8px' }}>
                  <UserCircle2 size={24} color="#6b7280" />
                  <div style={{ fontSize: '14px', fontWeight: 500 }}>{selectedAccount.email}</div>
                  <button type="button" onClick={() => setSelectedAccount(null)} style={{ marginLeft: 'auto', fontSize: '12px', color: '#3b82f6' }}>Change</button>
                </div>
              ) : (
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
              )}
              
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

              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <input 
                  type="checkbox" 
                  id="remember" 
                  checked={rememberMe} 
                  onChange={(e) => setRememberMe(e.target.checked)} 
                />
                <label htmlFor="remember" style={{ fontSize: '14px', color: '#4b5563' }}>Remember me</label>
              </div>

              <button type="submit" className="btn btn-primary" style={{ marginTop: '8px', padding: '12px' }}>
                Sign In
              </button>
              
              <div style={{ textAlign: 'center', fontSize: '14px', color: '#6b7280', marginTop: '8px' }}>
                Don't have an account? <Link to="/signup" style={{ color: '#3b82f6', fontWeight: 500 }}>Sign up</Link>
              </div>
            </form>
          )}
        </div>
      </div>
      <div style={{ flex: 1, backgroundColor: '#0f172a', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', padding: '40px', color: 'white' }}>
        <h2 style={{ fontSize: '32px', fontWeight: 600, marginBottom: '16px', maxWidth: '400px', lineHeight: 1.2 }}>
          Manage your team's work in one place.
        </h2>
        <p style={{ color: '#94a3b8', maxWidth: '400px', lineHeight: 1.5 }}>
          Plan, track, and manage agile and software development projects in TaskFlow. Customize your workflow, collaborate, and release great software.
        </p>
      </div>
    </div>
  );
};

export default Login;
