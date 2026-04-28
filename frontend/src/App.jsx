import React, { useEffect, useState } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import useUserStore from './store/userStore';
import { authApi } from './services/api';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import Profile from './pages/Profile';
import UserProfile from './pages/UserProfile';
import Messages from './pages/Messages';
import Chat from './pages/Chat';
import Upload from './pages/Upload';
import Search from './pages/Search';
import TabBar from './components/TabBar';
import ProtectedRoute from './components/ProtectedRoute';

function App() {
  const { user, token, login, logout } = useUserStore();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const checkAuth = async () => {
      if (token) {
        try {
          const response = await authApi.getCurrentUser();
          if (response.success) {
            login(response.data, token);
          } else {
            logout();
          }
        } catch (error) {
          console.error('验证token失败:', error);
          logout();
        }
      }
      setLoading(false);
    };

    checkAuth();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center inset-0" style={{ width: '100%', height: '100%', backgroundColor: '#000' }}>
        <div className="text-center">
          <div style={{ 
            width: 40, 
            height: 40, 
            border: '3px solid #333', 
            borderTopColor: '#fe2c55', 
            borderRadius: '50%',
            animation: 'rotate 1s linear infinite'
          }}></div>
          <p style={{ marginTop: 16, color: '#808080' }}>加载中...</p>
        </div>
      </div>
    );
  }

  return (
    <div style={{ width: '100%', height: '100%', position: 'relative' }}>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/" element={<Home />} />
        <Route path="/search" element={<Search />} />
        <Route path="/upload" element={
          <ProtectedRoute>
            <Upload />
          </ProtectedRoute>
        } />
        <Route path="/messages" element={
          <ProtectedRoute>
            <Messages />
          </ProtectedRoute>
        } />
        <Route path="/chat/:userId" element={
          <ProtectedRoute>
            <Chat />
          </ProtectedRoute>
        } />
        <Route path="/profile" element={
          <ProtectedRoute>
            <Profile />
          </ProtectedRoute>
        } />
        <Route path="/user/:id" element={<UserProfile />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      
      <TabBar />
    </div>
  );
}

export default App;
