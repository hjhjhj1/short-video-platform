import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import useUserStore from '../store/userStore';
import { userApi } from '../services/api';
import VideoGrid from '../components/VideoGrid';
import './UserProfile.css';

function UserProfile() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user: currentUser, isLoggedIn, toggleFollow } = useUserStore();
  
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('videos');
  const [isFollowing, setIsFollowing] = useState(false);

  useEffect(() => {
    loadUserProfile();
  }, [id]);

  const loadUserProfile = async () => {
    try {
      setLoading(true);
      
      const mockUsers = [
        { 
          id: 'user1', 
          username: 'user1', 
          nickname: '小明同学', 
          avatar: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=可爱%20年轻%20亚洲%20男孩%20头像%20卡通风格&image_size=square', 
          bio: '热爱生活，记录美好瞬间 ✨', 
          following: [], 
          followers: [], 
          likes: 1256, 
          followingCount: 45, 
          followerCount: 128 
        },
        { 
          id: 'user2', 
          username: 'user2', 
          nickname: '旅行达人Lisa', 
          avatar: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=年轻%20亚洲%20女性%20旅行者%20头像%20微笑&image_size=square', 
          bio: '用镜头记录世界的美好 🌍 走遍100+城市', 
          following: [], 
          followers: [], 
          likes: 8934, 
          followingCount: 120, 
          followerCount: 2560 
        },
        { 
          id: 'user3', 
          username: 'user3', 
          nickname: '美食探店阿杰', 
          avatar: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=亚洲%20男性%20厨师%20头像%20微笑&image_size=square', 
          bio: '吃遍天下美食，分享美味瞬间 🍜', 
          following: [], 
          followers: [], 
          likes: 15678, 
          followingCount: 89, 
          followerCount: 5890 
        },
        { 
          id: 'user4', 
          username: 'user4', 
          nickname: '健身教练王哥', 
          avatar: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=强壮%20亚洲%20男性%20健身%20头像&image_size=square', 
          bio: '健身改变人生，一起来运动吧 💪', 
          following: [], 
          followers: [], 
          likes: 23456, 
          followingCount: 67, 
          followerCount: 8900 
        },
        { 
          id: 'user5', 
          username: 'user5', 
          nickname: '宠物萌宠小雪', 
          avatar: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=年轻%20亚洲%20女性%20抱着%20猫咪%20头像&image_size=square', 
          bio: '家里有三只喵星人，分享萌宠日常 🐱', 
          following: [], 
          followers: [], 
          likes: 45678, 
          followingCount: 234, 
          followerCount: 15600 
        }
      ];

      const foundUser = mockUsers.find(u => u.id === id);
      
      if (foundUser) {
        setUser(foundUser);
        if (currentUser) {
          setIsFollowing(currentUser.following?.includes(id) || false);
        }
      } else {
        try {
          const response = await userApi.getUserById(id);
          if (response.success) {
            setUser(response.data);
          }
        } catch (error) {
          console.error('加载用户信息失败:', error);
          setUser(null);
        }
      }
    } catch (error) {
      console.error('加载用户信息失败:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatNumber = (num) => {
    if (num >= 10000) {
      return (num / 10000).toFixed(1) + 'w';
    }
    if (num >= 1000) {
      return (num / 1000).toFixed(1) + 'k';
    }
    return num.toString();
  };

  const handleFollow = async () => {
    if (!isLoggedIn) {
      navigate('/login');
      return;
    }

    if (currentUser?.id === id) {
      return;
    }

    try {
      if (isFollowing) {
        await userApi.unfollow(id);
      } else {
        await userApi.follow(id);
      }
      
      if (currentUser) {
        toggleFollow(id, isFollowing);
      }
      
      setIsFollowing(!isFollowing);
      
      setUser(prev => ({
        ...prev,
        followerCount: isFollowing 
          ? Math.max(0, (prev?.followerCount || 0) - 1)
          : (prev?.followerCount || 0) + 1
      }));
    } catch (error) {
      console.error('关注失败:', error);
    }
  };

  const handleChat = () => {
    if (!isLoggedIn) {
      navigate('/login');
      return;
    }
    navigate(`/chat/${id}`);
  };

  const tabs = [
    { id: 'videos', label: '作品', icon: 'grid' },
    { id: 'liked', label: '喜欢', icon: 'heart' }
  ];

  const mockVideos = [
    { id: 'v1', cover: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=美丽%20日落%20短视频%20封面&image_size=portrait_9_16', title: '日落太美了', views: 12500 },
    { id: 'v2', cover: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=健身%20训练%20短视频%20封面&image_size=portrait_9_16', title: '健身打卡', views: 8900 },
    { id: 'v3', cover: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=美食%20火锅%20短视频%20封面&image_size=portrait_9_16', title: '美食探店', views: 15600 },
    { id: 'v4', cover: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=猫咪%20宠物%20短视频%20封面&image_size=portrait_9_16', title: '萌宠日常', views: 23400 }
  ];

  if (loading) {
    return (
      <div className="user-profile-container">
        <div className="profile-loading">
          <div className="loading-spinner"></div>
          <p>加载中...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="user-profile-container">
        <div className="no-login">
          <svg viewBox="0 0 24 24" width="64" height="64" fill="#666">
            <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-2h2v2zm0-4h-2V7h2v6z"/>
          </svg>
          <p>用户不存在</p>
          <button className="back-btn" onClick={() => navigate(-1)}>
            返回
          </button>
        </div>
      </div>
    );
  }

  const isOwnProfile = currentUser?.id === id;

  return (
    <div className="user-profile-container">
      <div className="profile-header">
        <div className="header-back">
          <button className="back-btn" onClick={() => navigate(-1)}>
            <svg viewBox="0 0 24 24" width="24" height="24" fill="#fff">
              <path d="M20 11H7.83l5.59-5.59L12 4l-8 8 8 8 1.41-1.41L7.83 13H20v-2z"/>
            </svg>
          </button>
          <span className="header-title">{user.nickname}</span>
          <div style={{ width: 40 }}></div>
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

        {!isOwnProfile && (
          <div className="profile-actions">
            <button 
              className={`follow-btn ${isFollowing ? 'following' : ''}`}
              onClick={handleFollow}
            >
              {isFollowing ? '已关注' : '+ 关注'}
            </button>
            <button className="chat-btn" onClick={handleChat}>
              <svg viewBox="0 0 24 24" width="20" height="20" fill="#fff">
                <path d="M20 2H4c-1.1 0-1.99.9-1.99 2L2 22l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zm0 14H6l-2 2V4h16v12z"/>
              </svg>
              私信
            </button>
          </div>
        )}
      </div>

      <div className="profile-tabs">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            className={`profile-tab ${activeTab === tab.id ? 'active' : ''}`}
            onClick={() => setActiveTab(tab.id)}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className="profile-content">
        <VideoGrid videos={activeTab === 'videos' ? mockVideos : []} />
      </div>
    </div>
  );
}

export default UserProfile;
