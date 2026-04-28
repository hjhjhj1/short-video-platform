import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import useUserStore from '../store/userStore';
import { authApi } from '../services/api';
import './Auth.css';

function Login() {
  const navigate = useNavigate();
  const { login } = useUserStore();
  
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!username.trim()) {
      setError('请输入用户名');
      return;
    }

    if (!password) {
      setError('请输入密码');
      return;
    }

    setLoading(true);

    try {
      const mockUsers = [
        { id: 'user1', username: 'user1', password: 'password123', nickname: '小明同学', avatar: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=可爱%20年轻%20亚洲%20男孩%20头像%20卡通风格&image_size=square', bio: '热爱生活，记录美好瞬间 ✨', following: [], followers: [], likes: 1256, followingCount: 45, followerCount: 128 },
        { id: 'user2', username: 'user2', password: 'password123', nickname: '旅行达人Lisa', avatar: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=年轻%20亚洲%20女性%20旅行者%20头像%20微笑&image_size=square', bio: '用镜头记录世界的美好 🌍', following: [], followers: [], likes: 8934, followingCount: 120, followerCount: 2560 }
      ];

      const user = mockUsers.find(u => u.username === username);
      
      if (user && (password === 'password123' || password === user.password)) {
        const { password: _, ...userWithoutPassword } = user;
        const mockToken = 'mock-jwt-token-' + Date.now();
        login(userWithoutPassword, mockToken);
        navigate('/', { replace: true });
        return;
      }

      try {
        const response = await authApi.login({ username, password });
        
        if (response.success) {
          login(response.data.user, response.data.token);
          navigate('/', { replace: true });
        } else {
          setError(response.message || '登录失败');
        }
      } catch (apiError) {
        setError('用户名或密码错误');
      }
    } catch (error) {
      console.error('登录错误:', error);
      setError('登录失败，请稍后重试');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-header">
        <button className="back-btn" onClick={() => navigate(-1)}>
          <svg viewBox="0 0 24 24" width="24" height="24" fill="#fff">
            <path d="M20 11H7.83l5.59-5.59L12 4l-8 8 8 8 1.41-1.41L7.83 13H20v-2z"/>
          </svg>
        </button>
        <h1 className="auth-title">登录</h1>
        <div style={{ width: 40 }}></div>
      </div>

      <div className="auth-content">
        <div className="auth-logo">
          <svg viewBox="0 0 24 24" width="80" height="80" fill="#fe2c55">
            <path d="M12 3v10.55c-.59-.34-1.27-.55-2-.55-2.21 0-4 1.79-4 4s1.79 4 4 4 4-1.79 4-4V7h4V3h-6z"/>
          </svg>
          <h2>短视频平台</h2>
        </div>

        <form className="auth-form" onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">用户名</label>
            <input
              type="text"
              className="form-input"
              placeholder="请输入用户名"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              autoComplete="username"
            />
          </div>

          <div className="form-group">
            <label className="form-label">密码</label>
            <div className="password-input-wrapper">
              <input
                type={showPassword ? 'text' : 'password'}
                className="form-input"
                placeholder="请输入密码"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="current-password"
              />
              <button
                type="button"
                className="toggle-password"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? (
                  <svg viewBox="0 0 24 24" width="24" height="24" fill="#808080">
                    <path d="M12 7c2.76 0 5 2.24 5 5 0 .65-.13 1.26-.36 1.83l2.92 2.92c1.51-1.26 2.7-2.89 3.43-4.75-1.73-4.39-6-7.5-11-7.5-1.4 0-2.74.25-3.98.7l2.16 2.16C10.74 7.13 11.35 7 12 7zM2 4.27l2.28 2.28.46.46A11.804 11.804 0 0 0 1 12c1.73 4.39 6 7.5 11 7.5 1.55 0 3.03-.3 4.38-.84l.42.42L19.73 22 21 20.73 3.27 3 2 4.27zM7.53 9.8l1.55 1.55c-.05.21-.08.43-.08.65 0 1.66 1.34 3 3 3 .22 0 .44-.03.65-.08l1.55 1.55c-.67.33-1.41.53-2.2.53-2.76 0-5-2.24-5-5 0-.79.2-1.53.53-2.2zm4.31-.78l3.15 3.15.02-.16c0-1.66-1.34-3-3-3l-.17.01z"/>
                  </svg>
                ) : (
                  <svg viewBox="0 0 24 24" width="24" height="24" fill="#808080">
                    <path d="M12 4.5C7 4.5 2.73 7.61 1 12c1.73 4.39 6 7.5 11 7.5s9.27-3.11 11-7.5c-1.73-4.39-6-7.5-11-7.5zM12 17c-2.76 0-5-2.24-5-5s2.24-5 5-5 5 2.24 5 5-2.24 5-5 5zm0-8c-1.66 0-3 1.34-3 3s1.34 3 3 3 3-1.34 3-3-1.34-3-3-3z"/>
                  </svg>
                )}
              </button>
            </div>
          </div>

          {error && (
            <div className="form-error">
              <svg viewBox="0 0 24 24" width="18" height="18" fill="#fe2c55">
                <path d="M1 21h22L12 2 1 21zm12-3h-2v-2h2v2zm0-4h-2v-4h2v4z"/>
              </svg>
              {error}
            </div>
          )}

          <button
            type="submit"
            className="auth-btn"
            disabled={loading}
          >
            {loading ? (
              <>
                <div className="btn-spinner"></div>
                登录中...
              </>
            ) : (
              '登录'
            )}
          </button>

          <div className="auth-footer">
            <span>还没有账号？</span>
            <Link to="/register" className="auth-link">
              立即注册
            </Link>
          </div>

          <div className="demo-hint">
            <p>演示账号：user1 / password123</p>
          </div>
        </form>
      </div>
    </div>
  );
}

export default Login;
