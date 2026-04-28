import React, { useState, useEffect, useRef } from 'react';
import useUserStore from '../store/userStore';
import { videoApi } from '../services/api';
import './CommentModal.css';

function CommentModal({ videoId, onClose }) {
  const { user, isLoggedIn } = useUserStore();
  const [comments, setComments] = useState([]);
  const [newComment, setNewComment] = useState('');
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const commentsRef = useRef(null);
  const inputRef = useRef(null);

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const diff = now - date;
    
    if (diff < 60 * 1000) {
      return '刚刚';
    }
    if (diff < 60 * 60 * 1000) {
      return `${Math.floor(diff / (60 * 1000))}分钟前`;
    }
    if (diff < 24 * 60 * 60 * 1000) {
      return `${Math.floor(diff / (60 * 60 * 1000))}小时前`;
    }
    if (diff < 7 * 24 * 60 * 60 * 1000) {
      return `${Math.floor(diff / (24 * 60 * 60 * 1000))}天前`;
    }
    
    return date.toLocaleDateString('zh-CN');
  };

  const loadComments = async (pageNum = 1) => {
    try {
      setLoading(true);
      const response = await videoApi.getComments(videoId, { page: pageNum, limit: 20 });
      
      if (response.success) {
        if (pageNum === 1) {
          setComments(response.data.comments);
        } else {
          setComments(prev => [...prev, ...response.data.comments]);
        }
        setHasMore(pageNum < response.data.totalPages);
        setPage(pageNum);
      }
    } catch (error) {
      console.error('加载评论失败:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadComments(1);
  }, [videoId]);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  const handleSubmit = async () => {
    if (!newComment.trim()) return;
    
    if (!isLoggedIn) {
      alert('请先登录');
      return;
    }

    try {
      const response = await videoApi.addComment(videoId, {
        userId: user.id,
        username: user.nickname,
        userAvatar: user.avatar,
        content: newComment.trim()
      });

      if (response.success) {
        setComments(prev => [response.data, ...prev]);
        setNewComment('');
      }
    } catch (error) {
      console.error('发送评论失败:', error);
    }
  };

  const handleScroll = (e) => {
    const { scrollTop, scrollHeight, clientHeight } = e.target;
    
    if (scrollHeight - scrollTop <= clientHeight + 100 && hasMore && !loading) {
      loadComments(page + 1);
    }
  };

  const handleOverlayClick = (e) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  return (
    <div className="comment-modal-overlay" onClick={handleOverlayClick}>
      <div className="comment-modal slide-up">
        <div className="comment-modal-header">
          <span className="comment-count">{comments.length} 条评论</span>
          <button className="close-btn" onClick={onClose}>
            <svg viewBox="0 0 24 24" width="24" height="24" fill="#fff">
              <path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"/>
            </svg>
          </button>
        </div>

        <div className="comment-list" ref={commentsRef} onScroll={handleScroll}>
          {comments.length === 0 && !loading ? (
            <div className="no-comments">
              <svg viewBox="0 0 24 24" width="48" height="48" fill="#666">
                <path d="M20 2H4c-1.1 0-2 .9-2 2v18l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zm0 14H6l-2 2V4h16v12z"/>
              </svg>
              <p>暂无评论，快来抢沙发吧！</p>
            </div>
          ) : (
            comments.map((comment) => (
              <div key={comment.id} className="comment-item">
                <img 
                  src={comment.userAvatar} 
                  alt={comment.username} 
                  className="comment-avatar"
                />
                <div className="comment-content">
                  <div className="comment-header">
                    <span className="comment-username">{comment.username}</span>
                    <span className="comment-time">{formatDate(comment.createdAt)}</span>
                  </div>
                  <p className="comment-text">{comment.content}</p>
                  <div className="comment-actions">
                    <button className="comment-like">
                      <svg viewBox="0 0 24 24" width="18" height="18" fill="#808080">
                        <path d="M16.5 3c-1.74 0-3.41.81-4.5 2.09C10.91 3.81 9.24 3 7.5 3 4.42 3 2 5.42 2 8.5c0 3.78 3.4 6.86 8.55 11.54L12 21.35l1.45-1.32C18.6 15.36 22 12.28 22 8.5 22 5.42 19.58 3 16.5 3zm-4.4 15.55l-.1.1-.1-.1C7.14 14.24 4 11.39 4 8.5 4 6.5 5.5 5 7.5 5c1.54 0 3.04.99 3.57 2.36h1.87C13.46 5.99 14.96 5 16.5 5c2 0 3.5 1.5 3.5 3.5 0 2.89-3.14 5.74-7.9 10.05z"/>
                      </svg>
                      {comment.likes > 0 && <span>{comment.likes}</span>}
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
          
          {loading && (
            <div className="loading-more">
              <div className="loading-spinner"></div>
              <span>加载中...</span>
            </div>
          )}
        </div>

        <div className="comment-input-section">
          <input
            ref={inputRef}
            type="text"
            className="comment-input"
            placeholder={isLoggedIn ? '说点什么...' : '登录后发表评论'}
            value={newComment}
            onChange={(e) => setNewComment(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                handleSubmit();
              }
            }}
            disabled={!isLoggedIn}
          />
          <button 
            className={`send-btn ${newComment.trim() ? 'active' : ''}`}
            onClick={handleSubmit}
            disabled={!newComment.trim() || !isLoggedIn}
          >
            发送
          </button>
        </div>
      </div>
    </div>
  );
}

export default CommentModal;
