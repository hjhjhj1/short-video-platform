import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import useUserStore from '../store/userStore';
import VideoGrid from '../components/VideoGrid';
import './Profile.css';

function Profile() {
  const navigate = useNavigate();
  const { user, logout } = useUserStore();
  const [activeTab, setActiveTab] = useState('videos');

  if (!user) {
    return (
      <div className="profile-container">
        <div className="no-login">
          <svg viewBox="0 0 24 24" width="64" height="64" fill="#666">
            <path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"/>
          </svg>
          <p>请先登录</p>
          <button className="login-btn" onClick={() => navigate('/login')}>
            去登录
          </button>
        </div>
      </div>
    );
  }

  const formatNumber = (num) => {
    if (num >= 10000) {
      return (num / 10000).toFixed(1) + 'w';
    }
    if (num >= 1000) {
      return (num / 1000).toFixed(1) + 'k';
    }
    return num.toString();
  };

  const tabs = [
    { id: 'videos', label: '作品', icon: 'grid' },
    { id: 'liked', label: '喜欢', icon: 'heart' },
    { id: 'collected', label: '收藏', icon: 'bookmark' }
  ];

  const mockVideos = [
    { id: 'v1', cover: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=美丽%20日落%20短视频%20封面&image_size=portrait_9_16', title: '日落太美了', views: 12500 },
    { id: 'v2', cover: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=健身%20训练%20短视频%20封面&image_size=portrait_9_16', title: '健身打卡', views: 8900 },
    { id: 'v3', cover: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=美食%20火锅%20短视频%20封面&image_size=portrait_9_16', title: '美食探店', views: 15600 },
    { id: 'v4', cover: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=猫咪%20宠物%20短视频%20封面&image_size=portrait_9_16', title: '萌宠日常', views: 23400 },
    { id: 'v5', cover: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=旅行%20风景%20短视频%20封面&image_size=portrait_9_16', title: '旅行记录', views: 9800 },
    { id: 'v6', cover: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=舞蹈%20表演%20短视频%20封面&image_size=portrait_9_16', title: '舞蹈练习', views: 18700 }
  ];

  const handleLogout = () => {
    logout();
    navigate('/', { replace: true });
  };

  return (
    <div className="profile-container">
      <div className="profile-header">
        <div className="header-actions">
          <button className="header-btn" onClick={() => navigate('/search')}>
            <svg viewBox="0 0 24 24" width="24" height="24" fill="#fff">
              <path d="M15.5 14h-.79l-.28-.27C15.41 12.59 16 11.11 16 9.5 16 5.91 13.09 3 9.5 3S3 5.91 3 9.5 5.91 16 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z"/>
            </svg>
          </button>
          <button className="header-btn" onClick={() => navigate('/messages')}>
            <svg viewBox="0 0 24 24" width="24" height="24" fill="#fff">
              <path d="M20 2H4c-1.1 0-1.99.9-1.99 2L2 22l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zm0 14H6l-2 2V4h16v12z"/>
            </svg>
          </button>
          <button className="header-btn" onClick={handleLogout}>
            <svg viewBox="0 0 24 24" width="24" height="24" fill="#fff">
              <path d="M17 7l-1.41 1.41L18.17 11H8v2h10.17l-2.58 2.58L17 17l5-5zM4 5h8V3H4c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h8v-2H4V5z"/>
            </svg>
          </button>
        </div>

        <div className="profile-info">
          <img src={user.avatar} alt={user.nickname} className="profile-avatar" />
          <h1 className="profile-nickname">{user.nickname}</h1>
          <p className="profile-username">@{user.username}</p>
          {user.bio && <p className="profile-bio">{user.bio}</p>}
        </div>

        <div className="profile-stats">
          <div className="stat-item">
            <span className="stat-value">{formatNumber(user.followingCount || 0)}</span>
            <span className="stat-label">关注</span>
          </div>
          <div className="stat-divider"></div>
          <div className="stat-item">
            <span className="stat-value">{formatNumber(user.followerCount || 0)}</span>
            <span className="stat-label">粉丝</span>
          </div>
          <div className="stat-divider"></div>
          <div className="stat-item">
            <span className="stat-value">{formatNumber(user.likes || 0)}</span>
            <span className="stat-label">获赞</span>
          </div>
        </div>

        <div className="profile-actions">
          <button className="edit-profile-btn">
            编辑资料
          </button>
          <button className="share-profile-btn">
            <svg viewBox="0 0 24 24" width="20" height="20" fill="#fff">
              <path d="M18 16.08c-.76 0-1.44.3-1.96.77L8.91 12.7c.05-.23.09-.46.09-.7s-.04-.47-.09-.7l7.05-4.11c.54.5 1.25.81 2.04.81 1.66 0 3-1.34 3-3s-1.34-3-3-3-3 1.34-3 3c0 .24.04.47.09.7L8.04 9.81C7.5 9.31 6.79 9 6 9c-1.66 0-3 1.34-3 3s1.34 3 3 3c.79 0 1.5-.31 2.04-.81l7.12 4.16c-.05.21-.08.43-.08.65 0 1.61 1.31 2.92 2.92 2.92s2.92-1.31 2.92-2.92-1.31-2.92-2.92-2.92z"/>
            </svg>
          </button>
        </div>
      </div>

      <div className="profile-tabs">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            className={`profile-tab ${activeTab === tab.id ? 'active' : ''}`}
            onClick={() => setActiveTab(tab.id)}
          >
            {tab.icon === 'grid' && (
              <svg viewBox="0 0 24 24" width="24" height="24" fill={activeTab === tab.id ? '#fff' : '#808080'}>
                <path d="M4 8h4V4H4v4zm6 12h4v-4h-4v4zm-6 0h4v-4H4v4zm0-6h4v-4H4v4zm6 0h4v-4h-4v4zm6-10v4h4V4h-4zm-6 4h4V4h-4v4zm6 6h4v-4h-4v4zm0 6h4v-4h-4v4z"/>
              </svg>
            )}
            {tab.icon === 'heart' && (
              <svg viewBox="0 0 24 24" width="24" height="24" fill={activeTab === tab.id ? '#fff' : '#808080'}>
                <path d="M16.5 3c-1.74 0-3.41.81-4.5 2.09C10.91 3.81 9.24 3 7.5 3 4.42 3 2 5.42 2 8.5c0 3.78 3.4 6.86 8.55 11.54L12 21.35l1.45-1.32C18.6 15.36 22 12.28 22 8.5 22 5.42 19.58 3 16.5 3zm-4.4 15.55l-.1.1-.1-.1C7.14 14.24 4 11.39 4 8.5 4 6.5 5.5 5 7.5 5c1.54 0 3.04.99 3.57 2.36h1.87C13.46 5.99 14.96 5 16.5 5c2 0 3.5 1.5 3.5 3.5 0 2.89-3.14 5.74-7.9 10.05z"/>
              </svg>
            )}
            {tab.icon === 'bookmark' && (
              <svg viewBox="0 0 24 24" width="24" height="24" fill={activeTab === tab.id ? '#fff' : '#808080'}>
                <path d="M17 3H7c-1.1 0-1.99.9-1.99 2L5 21l7-3 7 3V5c0-1.1-.9-2-2-2zm0 15l-5-2.18L7 18V5h10v13z"/>
              </svg>
            )}
          </button>
        ))}
      </div>

      <div className="profile-content">
        <VideoGrid videos={mockVideos} />
      </div>
    </div>
  );
}

export default Profile;
