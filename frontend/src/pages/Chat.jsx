import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import useUserStore from '../store/userStore';
import { messageApi } from '../services/api';
import './Chat.css';

function Chat() {
  const { userId } = useParams();
  const navigate = useNavigate();
  const { user } = useUserStore();
  
  const [otherUser, setOtherUser] = useState(null);
  const [messages, setMessages] = useState([]);
  const [inputText, setInputText] = useState('');
  const [loading, setLoading] = useState(true);
  const [showEmoji, setShowEmoji] = useState(false);
  
  const messagesEndRef = useRef(null);
  const fileInputRef = useRef(null);

  const emojis = [
    '😀', '😂', '🥰', '😍', '🤔', '😭', '😡', '👍',
    '👎', '❤️', '🔥', '🎉', '💯', '✨', '🙏', '👏',
    '😘', '😊', '🥺', '😎', '😴', '😱', '🤣', '😉',
    '💪', '🎵', '🎬', '📸', '🎁', '🌟', '💋', '🌹'
  ];

  useEffect(() => {
    loadConversation();
  }, [userId]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const loadConversation = async () => {
    try {
      setLoading(true);
      
      const mockUser = {
        id: userId,
        nickname: '旅行达人Lisa',
        avatar: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=年轻%20亚洲%20女性%20旅行者%20头像%20微笑&image_size=square'
      };

      const mockMessages = [
        {
          id: 'msg1',
          fromUserId: userId,
          toUserId: user?.id,
          content: '你好呀！看到你点赞了我的视频，谢谢你的喜欢～',
          type: 'text',
          read: true,
          createdAt: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString()
        },
        {
          id: 'msg2',
          fromUserId: user?.id,
          toUserId: userId,
          content: '你的旅行视频太美了，请问是在哪里拍的呀？',
          type: 'text',
          read: true,
          createdAt: new Date(Date.now() - 23.5 * 60 * 60 * 1000).toISOString()
        },
        {
          id: 'msg3',
          fromUserId: userId,
          toUserId: user?.id,
          content: '谢谢！是在云南大理拍的，那里真的很美～',
          type: 'text',
          read: true,
          createdAt: new Date(Date.now() - 23 * 60 * 60 * 1000).toISOString()
        }
      ];

      setOtherUser(mockUser);
      setMessages(mockMessages);

      try {
        const response = await messageApi.getConversation(userId);
        if (response.success) {
          if (response.data.otherUser) {
            setOtherUser(response.data.otherUser);
          }
          if (response.data.messages) {
            setMessages(response.data.messages);
          }
        }
      } catch (apiError) {
        console.log('使用模拟数据');
      }
    } catch (error) {
      console.error('加载聊天记录失败:', error);
    } finally {
      setLoading(false);
    }
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleSend = async () => {
    if (!inputText.trim()) return;

    const newMessage = {
      id: `msg-${Date.now()}`,
      fromUserId: user?.id,
      toUserId: userId,
      content: inputText.trim(),
      type: 'text',
      read: false,
      createdAt: new Date().toISOString()
    };

    setMessages(prev => [...prev, newMessage]);
    setInputText('');
    setShowEmoji(false);

    try {
      await messageApi.sendMessage({
        toUserId: userId,
        content: inputText.trim(),
        type: 'text'
      });
    } catch (error) {
      console.error('发送消息失败:', error);
    }
  };

  const handleEmojiClick = (emoji) => {
    setInputText(prev => prev + emoji);
  };

  const handleImageUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const newMessage = {
        id: `msg-${Date.now()}`,
        fromUserId: user?.id,
        toUserId: userId,
        content: event.target?.result,
        type: 'image',
        read: false,
        createdAt: new Date().toISOString()
      };
      setMessages(prev => [...prev, newMessage]);
    };
    reader.readAsDataURL(file);
  };

  const formatTime = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' });
  };

  const isMyMessage = (msg) => msg.fromUserId === user?.id;

  if (loading) {
    return (
      <div className="chat-container">
        <div className="chat-loading">
          <div className="loading-spinner"></div>
          <p>加载中...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="chat-container">
      <div className="chat-header">
        <button className="back-btn" onClick={() => navigate(-1)}>
          <svg viewBox="0 0 24 24" width="24" height="24" fill="#fff">
            <path d="M20 11H7.83l5.59-5.59L12 4l-8 8 8 8 1.41-1.41L7.83 13H20v-2z"/>
          </svg>
        </button>
        
        <div className="chat-user-info">
          <img src={otherUser?.avatar} alt="" className="chat-avatar" />
          <span className="chat-username">{otherUser?.nickname}</span>
        </div>

        <div className="header-actions">
          <button className="header-btn">
            <svg viewBox="0 0 24 24" width="24" height="24" fill="#fff">
              <path d="M12 8c1.1 0 2-.9 2-2s-.9-2-2-2-2 .9-2 2 .9 2 2 2zm0 2c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2zm0 6c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2z"/>
            </svg>
          </button>
        </div>
      </div>

      <div className="chat-messages">
        {messages.map((msg, index) => (
          <div
            key={msg.id}
            className={`message-item ${isMyMessage(msg) ? 'my-message' : 'other-message'}`}
          >
            {!isMyMessage(msg) && (
              <img src={otherUser?.avatar} alt="" className="message-avatar" />
            )}
            
            <div className="message-content-wrapper">
              <div className={`message-bubble ${msg.type === 'image' ? 'image-bubble' : ''}`}>
                {msg.type === 'image' ? (
                  <img src={msg.content} alt="" className="message-image" />
                ) : (
                  <span className="message-text">{msg.content}</span>
                )}
              </div>
              <span className="message-time">{formatTime(msg.createdAt)}</span>
            </div>

            {isMyMessage(msg) && (
              <img src={user?.avatar} alt="" className="message-avatar" />
            )}
          </div>
        ))}
        <div ref={messagesEndRef} />
      </div>

      {showEmoji && (
        <div className="emoji-picker">
          <div className="emoji-grid">
            {emojis.map((emoji, index) => (
              <button
                key={index}
                className="emoji-item"
                onClick={() => handleEmojiClick(emoji)}
              >
                {emoji}
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="chat-input-section">
        <input
          type="file"
          ref={fileInputRef}
          style={{ display: 'none' }}
          accept="image/*"
          onChange={handleImageUpload}
        />

        <button
          className="input-action-btn"
          onClick={() => fileInputRef.current?.click()}
        >
          <svg viewBox="0 0 24 24" width="24" height="24" fill="#808080">
            <path d="M21 19V5c0-1.1-.9-2-2-2H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2zM8.5 13.5l2.5 3.01L14.5 12l4.5 6H5l3.5-4.5z"/>
          </svg>
        </button>

        <button
          className="input-action-btn"
          onClick={() => setShowEmoji(!showEmoji)}
        >
          <svg viewBox="0 0 24 24" width="24" height="24" fill={showEmoji ? '#fe2c55' : '#808080'}>
            <path d="M11.99 2C6.47 2 2 6.48 2 12s4.47 10 9.99 10C17.52 22 22 17.52 22 12S17.52 2 11.99 2zM12 20c-4.42 0-8-3.58-8-8s3.58-8 8-8 8 3.58 8 8-3.58 8-8 8zm3.5-9c.83 0 1.5-.67 1.5-1.5S16.33 8 15.5 8 14 8.67 14 9.5s.67 1.5 1.5 1.5zm-7 0c.83 0 1.5-.67 1.5-1.5S9.33 8 8.5 8 7 8.67 7 9.5 7.67 11 8.5 11zm3.5 6.5c2.33 0 4.31-1.46 5.11-3.5H6.89c.8 2.04 2.78 3.5 5.11 3.5z"/>
          </svg>
        </button>

        <input
          type="text"
          className="chat-input"
          placeholder="说点什么..."
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
              e.preventDefault();
              handleSend();
            }
          }}
        />

        <button
          className={`send-btn ${inputText.trim() ? 'active' : ''}`}
          onClick={handleSend}
          disabled={!inputText.trim()}
        >
          发送
        </button>
      </div>
    </div>
  );
}

export default Chat;
