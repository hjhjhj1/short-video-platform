import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import useUserStore from '../store/userStore';
import './TabBar.css';

function TabBar() {
  const location = useLocation();
  const navigate = useNavigate();
  const { isLoggedIn } = useUserStore();

  const tabs = [
    {
      path: '/',
      label: '首页',
      icon: (active) => (
        <svg viewBox="0 0 24 24" width="24" height="24" fill={active ? '#fff' : '#808080'}>
          <path d="M10 20v-6h4v6h5v-8h3L12 3 2 12h3v8z"/>
        </svg>
      )
    },
    {
      path: '/search',
      label: '发现',
      icon: (active) => (
        <svg viewBox="0 0 24 24" width="24" height="24" fill={active ? '#fff' : '#808080'}>
          <path d="M15.5 14h-.79l-.28-.27C15.41 12.59 16 11.11 16 9.5 16 5.91 13.09 3 9.5 3S3 5.91 3 9.5 5.91 16 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z"/>
        </svg>
      )
    },
    {
      path: '/upload',
      label: '发布',
      icon: () => (
        <div className="tab-add-icon">
          <svg viewBox="0 0 24 24" width="20" height="20" fill="#fff">
            <path d="M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6v2z"/>
          </svg>
        </div>
      )
    },
    {
      path: '/messages',
      label: '消息',
      icon: (active) => (
        <svg viewBox="0 0 24 24" width="24" height="24" fill={active ? '#fff' : '#808080'}>
          <path d="M20 2H4c-1.1 0-1.99.9-1.99 2L2 22l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zm-2 12H6v-2h12v2zm0-3H6V9h12v2zm0-3H6V6h12v2z"/>
        </svg>
      )
    },
    {
      path: '/profile',
      label: '我',
      icon: (active) => (
        <svg viewBox="0 0 24 24" width="24" height="24" fill={active ? '#fff' : '#808080'}>
          <path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"/>
        </svg>
      )
    }
  ];

  const handleTabClick = (path) => {
    if (path === '/upload' || path === '/messages' || path === '/profile') {
      if (!isLoggedIn) {
        navigate('/login');
        return;
      }
    }
    navigate(path);
  };

  const isTabActive = (path) => {
    if (path === '/') {
      return location.pathname === '/' || location.pathname === '';
    }
    return location.pathname.startsWith(path);
  };

  const hideTabBarPaths = ['/login', '/register', '/chat'];
  const shouldHide = hideTabBarPaths.some(path => location.pathname.startsWith(path));

  if (shouldHide) {
    return null;
  }

  return (
    <div className="tab-bar">
      {tabs.map((tab, index) => (
        <div
          key={index}
          className={`tab-item ${isTabActive(tab.path) ? 'active' : ''}`}
          onClick={() => handleTabClick(tab.path)}
        >
          {tab.icon(isTabActive(tab.path))}
          <span className="tab-label">{tab.label}</span>
        </div>
      ))}
    </div>
  );
}

export default TabBar;
