import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { messageApi } from '../services/api';
import './Messages.css';

function Messages() {
  const navigate = useNavigate();
  const [conversations, setConversations] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadConversations();
  }, []);

  const loadConversations = async () => {
    try {
      setLoading(true);
      
      const mockConversations = [
        {
          id: 'conv1',
          otherUser: {
            id: 'user2',
            nickname: '旅行达人Lisa',
            avatar: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=年轻%20亚洲%20女性%20旅行者%20头像%20微笑&image_size=square'
          },
          lastMessage: {
            content: '谢谢！是在云南大理拍的，那里真的很美～',
            createdAt: new Date(Date.now() - 23 * 60 * 60 * 1000).toISOString()
          },
          unreadCount: 0
        },
        {
          id: 'conv2',
          otherUser: {
            id: 'user3',
            nickname: '美食探店阿杰',
            avatar: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=亚洲%20男性%20厨师%20头像%20微笑&image_size=square'
          },
          lastMessage: {
            content: '这家店确实不错，下次一起去？',
            createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString()
          },
          unreadCount: 2
        }
      ];

      setConversations(mockConversations);

      try {
        const response = await messageApi.getConversations();
        if (response.success && response.data.length > 0) {
          setConversations(response.data);
        }
      } catch (apiError) {
        console.log('使用模拟数据');
      }
    } catch (error) {
      console.error('加载消息列表失败:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatTime = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const diff = now - date;
    
    if (diff < 24 * 60 * 60 * 1000) {
      return date.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' });
    }
    
    if (diff < 7 * 24 * 60 * 60 * 1000) {
      const days = ['日', '一', '二', '三', '四', '五', '六'];
      return `周${days[date.getDay()]}`;
    }
    
    return date.toLocaleDateString('zh-CN', { month: 'numeric', day: 'numeric' });
  };

  if (loading) {
    return (
      <div className="messages-container">
        <div className="messages-loading">
          <div className="loading-spinner"></div>
          <p>加载中...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="messages-container">
      <div className="messages-header">
        <h1 className="messages-title">消息</h1>
        <div className="header-actions">
          <button className="header-btn">
            <svg viewBox="0 0 24 24" width="24" height="24" fill="#fff">
              <path d="M18 16.08c-.76 0-1.44.3-1.96.77L8.91 12.7c.05-.23.09-.46.09-.7s-.04-.47-.09-.7l7.05-4.11c.54.5 1.25.81 2.04.81 1.66 0 3-1.34 3-3s-1.34-3-3-3-3 1.34-3 3c0 .24.04.47.09.7L8.04 9.81C7.5 9.31 6.79 9 6 9c-1.66 0-3 1.34-3 3s1.34 3 3 3c.79 0 1.5-.31 2.04-.81l7.12 4.16c-.05.21-.08.43-.08.65 0 1.61 1.31 2.92 2.92 2.92s2.92-1.31 2.92-2.92-1.31-2.92-2.92-2.92z"/>
            </svg>
          </button>
        </div>
      </div>

      <div className="messages-tabs">
        <button className="messages-tab active">
          私信
        </button>
        <button className="messages-tab">
          通知
        </button>
      </div>

      <div className="messages-list">
        {conversations.length === 0 ? (
          <div className="no-messages">
            <svg viewBox="0 0 24 24" width="64" height="64" fill="#666">
              <path d="M20 2H4c-1.1 0-1.99.9-1.99 2L2 22l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zm0 14H6l-2 2V4h16v12z"/>
            </svg>
            <p>暂无消息</p>
            <p className="hint">快去关注喜欢的创作者吧</p>
          </div>
        ) : (
          conversations.map((conv) => (
            <div 
              key={conv.id}
              className="conversation-item"
              onClick={() => navigate(`/chat/${conv.otherUser.id}`)}
            >
              <div className="conversation-avatar">
                <img 
                  src={conv.otherUser.avatar} 
                  alt={conv.otherUser.nickname} 
                />
                {conv.unreadCount > 0 && (
                  <div className="unread-badge">
                    {conv.unreadCount > 99 ? '99+' : conv.unreadCount}
                  </div>
                )}
              </div>
              
              <div className="conversation-content">
                <div className="conversation-header">
                  <span className="conversation-name">{conv.otherUser.nickname}</span>
                  {conv.lastMessage && (
                    <span className="conversation-time">
                      {formatTime(conv.lastMessage.createdAt)}
                    </span>
                  )}
                </div>
                
                {conv.lastMessage && (
                  <div className="conversation-preview">
                    {conv.lastMessage.type === 'image' ? (
                      <span className="image-preview">
                        <svg viewBox="0 0 24 24" width="14" height="14" fill="#808080">
                          <path d="M21 19V5c0-1.1-.9-2-2-2H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2zM8.5 13.5l2.5 3.01L14.5 12l4.5 6H5l3.5-4.5z"/>
                        </svg>
                        图片
                      </span>
                    ) : (
                      <span>{conv.lastMessage.content}</span>
                    )}
                  </div>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export default Messages;
