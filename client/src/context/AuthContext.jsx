import React, { createContext, useState, useEffect } from 'react';
import axios from 'axios';

export const AuthContext = createContext();

// Create an Axios instance
export const api = axios.create({
  baseURL: '/api',
});

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [accessToken, setAccessToken] = useState(null);
  const [loading, setLoading] = useState(true);

  // Setup Axios Interceptors
  useEffect(() => {
    const requestIntercept = api.interceptors.request.use(
      (config) => {
        if (accessToken) {
          config.headers['Authorization'] = `Bearer ${accessToken}`;
        }
        return config;
      },
      (error) => Promise.reject(error)
    );

    const responseIntercept = api.interceptors.response.use(
      (response) => response,
      async (error) => {
        const originalRequest = error.config;
        if (error.response?.status === 401 && !originalRequest._retry) {
          originalRequest._retry = true;
          try {
            const { data } = await axios.post('/api/users/refresh');
            setAccessToken(data.accessToken);
            originalRequest.headers['Authorization'] = `Bearer ${data.accessToken}`;
            return api(originalRequest);
          } catch (refreshError) {
            // Refresh token failed, logout
            setUser(null);
            setAccessToken(null);
            localStorage.removeItem('userInfo');
            window.location.href = '/login';
            return Promise.reject(refreshError);
          }
        }
        return Promise.reject(error);
      }
    );

    return () => {
      api.interceptors.request.eject(requestIntercept);
      api.interceptors.response.eject(responseIntercept);
    };
  }, [accessToken]);

  useEffect(() => {
    // Attempt to silently refresh on load if user info exists
    const userInfo = localStorage.getItem('userInfo');
    if (userInfo) {
      setUser(JSON.parse(userInfo));
      // Attempt to get a new access token
      axios.post('/api/users/refresh')
        .then(res => setAccessToken(res.data.accessToken))
        .catch(() => {
           // Silent fail, user must log in
           setUser(null);
           localStorage.removeItem('userInfo');
        })
        .finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, []);

  const login = async (email, password, rememberMe) => {
    try {
      const { data } = await axios.post('/api/users/auth', { email, password, rememberMe });
      setAccessToken(data.accessToken);
      const userData = { _id: data._id, name: data.name, email: data.email, role: data.role };
      setUser(userData);
      localStorage.setItem('userInfo', JSON.stringify(userData));
      
      // Save for "Saved Accounts" switcher
      const savedAccounts = JSON.parse(localStorage.getItem('savedAccounts') || '[]');
      if (!savedAccounts.some(acc => acc.email === data.email)) {
         savedAccounts.push({ email: data.email, name: data.name, role: data.role });
         localStorage.setItem('savedAccounts', JSON.stringify(savedAccounts));
      }
      
      return data;
    } catch (error) {
      throw error.response?.data?.message || 'Login failed';
    }
  };

  const signup = async (name, email, password, role) => {
    try {
      const { data } = await axios.post('/api/users', { name, email, password, role, rememberMe: true });
      setAccessToken(data.accessToken);
      const userData = { _id: data._id, name: data.name, email: data.email, role: data.role };
      setUser(userData);
      localStorage.setItem('userInfo', JSON.stringify(userData));
      return data;
    } catch (error) {
      throw error.response?.data?.message || 'Signup failed';
    }
  };

  const logout = async () => {
    try {
      await api.post('/users/logout');
      setUser(null);
      setAccessToken(null);
      localStorage.removeItem('userInfo');
    } catch (error) {
      console.error(error);
    }
  };

  return (
    <AuthContext.Provider value={{ user, accessToken, login, signup, logout, loading }}>
      {children}
    </AuthContext.Provider>
  );
};
