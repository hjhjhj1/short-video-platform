import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import useUserStore from '../store/userStore';
import { videoApi, userApi } from '../services/api';
import CommentModal from './CommentModal';
import ShareModal from './ShareModal';
import './VideoActions.css';

function VideoActions({ video, showHeartAnimation }) {
  const navigate = useNavigate();
  const { user, isLoggedIn } = useUserStore();
  
  const [isLiked, setIsLiked] = useState(user ? video.likedBy?.includes(user.id) : false);
  const [isCollected, setIsCollected] = useState(user ? video.collectedBy?.includes(user.id) : false);
  const [likesCount, setLikesCount] = useState(video.likes);
  const [collectionsCount, setCollectionsCount] = useState(video.collections);
  const [showCommentModal, setShowCommentModal] = useState(false);
  const [showShareModal, setShowShareModal] = useState(false);
  const [isFollowing, setIsFollowing] = useState(
    user ? user.following?.includes(video.userId) : false
  );

  const formatNumber = (num) => {
    if (num >= 10000) {
      return (num / 10000).toFixed(1) + 'w';
    }
    if (num >= 1000) {
      return (num / 1000).toFixed(1) + 'k';
    }
    return num.toString();
  };

  const handleLike = async (e) => {
    e.stopPropagation();
    
    if (!isLoggedIn) {
      navigate('/login');
      return;
    }

    try {
      if (isLiked) {
        await videoApi.unlikeVideo(video.id, user.id);
        setLikesCount(prev => Math.max(0, prev - 1));
      } else {
        await videoApi.likeVideo(video.id, user.id);
        setLikesCount(prev => prev + 1);
      }
      setIsLiked(!isLiked);
    } catch (error) {
      console.error('点赞失败:', error);
    }
  };

  const handleCollect = async (e) => {
    e.stopPropagation();
    
    if (!isLoggedIn) {
      navigate('/login');
      return;
    }

    try {
      if (isCollected) {
        await videoApi.uncollectVideo(video.id, user.id);
        setCollectionsCount(prev => Math.max(0, prev - 1));
      } else {
        await videoApi.collectVideo(video.id, user.id);
        setCollectionsCount(prev => prev + 1);
      }
      setIsCollected(!isCollected);
    } catch (error) {
      console.error('收藏失败:', error);
    }
  };

  const handleComment = (e) => {
    e.stopPropagation();
    setShowCommentModal(true);
  };

  const handleShare = (e) => {
    e.stopPropagation();
    setShowShareModal(true);
  };

  const handleFollow = async (e) => {
    e.stopPropagation();
    
    if (!isLoggedIn) {
      navigate('/login');
      return;
    }

    if (user.id === video.userId) {
      return;
    }

    try {
      if (isFollowing) {
        await userApi.unfollow(video.userId);
      } else {
        await userApi.follow(video.userId);
      }
      setIsFollowing(!isFollowing);
    } catch (error) {
      console.error('关注失败:', error);
    }
  };

  const handleAvatarClick = (e) => {
    e.stopPropagation();
    navigate(`/user/${video.userId}`);
  };

  return (
    <>
      <div className="video-actions">
        <div className="action-avatar" onClick={handleAvatarClick}>
          <img src={video.userAvatar} alt={video.username} />
          
          {!isFollowing && user?.id !== video.userId && (
            <button className="follow-btn" onClick={handleFollow}>
              <svg viewBox="0 0 24 24" width="16" height="16" fill="#fff">
                <path d="M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6v2z"/>
              </svg>
            </button>
          )}
        </div>

        <div className="action-item" onClick={handleLike}>
          <div className={`action-icon ${isLiked ? 'liked' : ''} ${showHeartAnimation ? 'pulse' : ''}`}>
            {isLiked ? (
              <svg viewBox="0 0 24 24" width="28" height="28" fill="#fe2c55">
                <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/>
              </svg>
            ) : (
              <svg viewBox="0 0 24 24" width="28" height="28" fill="#fff">
                <path d="M16.5 3c-1.74 0-3.41.81-4.5 2.09C10.91 3.81 9.24 3 7.5 3 4.42 3 2 5.42 2 8.5c0 3.78 3.4 6.86 8.55 11.54L12 21.35l1.45-1.32C18.6 15.36 22 12.28 22 8.5 22 5.42 19.58 3 16.5 3zm-4.4 15.55l-.1.1-.1-.1C7.14 14.24 4 11.39 4 8.5 4 6.5 5.5 5 7.5 5c1.54 0 3.04.99 3.57 2.36h1.87C13.46 5.99 14.96 5 16.5 5c2 0 3.5 1.5 3.5 3.5 0 2.89-3.14 5.74-7.9 10.05z"/>
              </svg>
            )}
          </div>
          <span className="action-label">{formatNumber(likesCount)}</span>
        </div>

        <div className="action-item" onClick={handleComment}>
          <div className="action-icon">
            <svg viewBox="0 0 24 24" width="28" height="28" fill="#fff">
              <path d="M20 2H4c-1.1 0-2 .9-2 2v18l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zm0 14H6l-2 2V4h16v12z"/>
            </svg>
          </div>
          <span className="action-label">{formatNumber(video.comments)}</span>
        </div>

        <div className="action-item" onClick={handleCollect}>
          <div className={`action-icon ${isCollected ? 'collected' : ''}`}>
            {isCollected ? (
              <svg viewBox="0 0 24 24" width="28" height="28" fill="#ffc107">
                <path d="M17 3H7c-1.1 0-1.99.9-1.99 2L5 21l7-3 7 3V5c0-1.1-.9-2-2-2z"/>
              </svg>
            ) : (
              <svg viewBox="0 0 24 24" width="28" height="28" fill="#fff">
                <path d="M17 3H7c-1.1 0-1.99.9-1.99 2L5 21l7-3 7 3V5c0-1.1-.9-2-2-2zm0 15l-5-2.18L7 18V5h10v13z"/>
              </svg>
            )}
          </div>
          <span className="action-label">{formatNumber(collectionsCount)}</span>
        </div>

        <div className="action-item" onClick={handleShare}>
          <div className="action-icon">
            <svg viewBox="0 0 24 24" width="28" height="28" fill="#fff">
              <path d="M18 16.08c-.76 0-1.44.3-1.96.77L8.91 12.7c.05-.23.09-.46.09-.7s-.04-.47-.09-.7l7.05-4.11c.54.5 1.25.81 2.04.81 1.66 0 3-1.34 3-3s-1.34-3-3-3-3 1.34-3 3c0 .24.04.47.09.7L8.04 9.81C7.5 9.31 6.79 9 6 9c-1.66 0-3 1.34-3 3s1.34 3 3 3c.79 0 1.5-.31 2.04-.81l7.12 4.16c-.05.21-.08.43-.08.65 0 1.61 1.31 2.92 2.92 2.92s2.92-1.31 2.92-2.92-1.31-2.92-2.92-2.92z"/>
            </svg>
          </div>
          <span className="action-label">{formatNumber(video.shares)}</span>
        </div>

        <div className="music-disc">
          <img src={video.userAvatar} alt="音乐" className="music-avatar rotate" />
        </div>
      </div>

      {showCommentModal && (
        <CommentModal 
          videoId={video.id}
          onClose={() => setShowCommentModal(false)}
        />
      )}

      {showShareModal && (
        <ShareModal 
          video={video}
          onClose={() => setShowShareModal(false)}
        />
      )}
    </>
  );
}

export default VideoActions;
