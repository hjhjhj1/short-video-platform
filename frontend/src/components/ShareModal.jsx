import React, { useEffect, useState } from 'react';
import { videoApi } from '../services/api';
import './ShareModal.css';

function ShareModal({ video, onClose }) {
  const [shareCount, setShareCount] = useState(video.shares);
  const [copied, setCopied] = useState(false);

  const shareOptions = [
    {
      name: '微信',
      icon: (
        <svg viewBox="0 0 24 24" width="32" height="32" fill="#7CB342">
          <path d="M8.691 2.188C3.891 2.188 0 5.476 0 9.53c0 2.212 1.17 4.203 3.002 5.55a.59.59 0 0 1 .213.665l-.39 1.48c-.019.07-.048.141-.048.213 0 .163.13.295.29.295a.326.326 0 0 0 .167-.054l1.903-1.114a.864.864 0 0 1 .717-.098 10.16 10.16 0 0 0 2.837.403c.276 0 .543-.027.811-.05-.857-2.578.157-4.972 1.932-6.446 1.703-1.415 3.882-1.98 5.853-1.838-.576-3.583-4.196-6.348-8.596-6.348zM5.785 5.991c.642 0 1.162.529 1.162 1.18a1.17 1.17 0 0 1-1.162 1.178A1.17 1.17 0 0 1 4.623 7.17c0-.651.52-1.18 1.162-1.18zm5.813 0c.642 0 1.162.529 1.162 1.18a1.17 1.17 0 0 1-1.162 1.178 1.17 1.17 0 0 1-1.162-1.178c0-.651.52-1.18 1.162-1.18zm5.34 2.867c-1.797-.052-3.746.512-5.28 1.786-1.72 1.428-2.687 3.72-1.78 6.22.942 2.453 3.666 4.229 6.884 4.229.826 0 1.622-.12 2.361-.336a.722.722 0 0 1 .598.082l1.584.926a.272.272 0 0 0 .14.047c.134 0 .24-.111.24-.247 0-.06-.023-.12-.038-.177l-.327-1.233a.582.582 0 0 1-.023-.156.49.49 0 0 1 .201-.398C23.024 18.48 24 16.82 24 14.98c0-3.21-2.931-5.837-6.656-6.088V8.89c-.135-.01-.27-.027-.406-.03zm-2.53 3.274c.535 0 .969.44.969.982a.976.976 0 0 1-.969.983.976.976 0 0 1-.969-.983c0-.542.434-.982.97-.982zm4.844 0c.535 0 .969.44.969.982a.976.976 0 0 1-.969.983.976.976 0 0 1-.969-.983c0-.542.434-.982.969-.982z"/>
        </svg>
      ),
      color: '#7CB342'
    },
    {
      name: '朋友圈',
      icon: (
        <svg viewBox="0 0 24 24" width="32" height="32" fill="#2196F3">
          <path d="M21.83 3.37c-.26-.45-.8-.63-1.34-.48L7.56 6.67c-.5.15-.83.59-.83 1.1v7.85c0 .36.19.7.5.89l5 3.02c.13.08.28.12.44.12.22 0 .43-.09.58-.26l7.02-7.82c.24-.27.35-.62.32-.98L21.83 3.37zM12 16c-1.66 0-3-1.34-3-3s1.34-3 3-3 3 1.34 3 3-1.34 3-3 3z"/>
        </svg>
      ),
      color: '#2196F3'
    },
    {
      name: '微博',
      icon: (
        <svg viewBox="0 0 24 24" width="32" height="32" fill="#E6162D">
          <path d="M10.098 20.323c-3.977.391-7.414-1.406-7.672-4.02-.259-2.609 2.759-5.047 6.74-5.441 3.979-.394 7.413 1.404 7.671 4.018.259 2.6-2.759 5.049-6.739 5.443zM9.05 17.219c-.384.616-1.208.884-1.829.602-.612-.279-.793-.991-.406-1.593.379-.595 1.176-.861 1.793-.601.622.263.82.972.442 1.592zm1.27-1.627c-.141.237-.449.353-.689.253-.236-.09-.313-.361-.177-.586.138-.227.436-.346.672-.24.239.09.315.36.194.573zm.176-2.719c-1.893-.493-4.033.45-4.857 2.118-.836 1.704-.026 3.591 1.886 4.21 1.983.64 4.318-.341 5.132-2.179.8-1.793-.201-3.642-2.161-4.149zm7.563-1.224c-.346-.105-.57-.18-.405-.649.354-1.014.389-1.891.004-2.517-.727-1.18-2.692-1.121-5.024-.034l.002.003c-2.058.953-3.552 2.654-3.552 4.439 0 .743.236 1.428.652 1.998-.116.077-.227.157-.33.24-.606.494-1.039 1.165-1.234 1.933-.148.583.206 1.163.797 1.304.587.142 1.16-.212 1.306-.794.114-.447.373-.847.734-1.143.367.653.945 1.177 1.654 1.513.697.33 1.478.497 2.292.497 2.92 0 5.529-2.233 5.529-5.039 0-1.915-1.145-3.598-2.848-4.308zm-1.952 1.052c.708.212 1.208.907 1.208 1.74 0 .972-.794 1.762-1.772 1.762-.98 0-1.772-.79-1.772-1.762 0-.833.5-1.529 1.208-1.74.192-.058.393-.088.596-.088.204 0 .405.03.596.088l-.064.002z"/>
        </svg>
      ),
      color: '#E6162D'
    },
    {
      name: 'QQ',
      icon: (
        <svg viewBox="0 0 24 24" width="32" height="32" fill="#12B7F5">
          <path d="M12.003 2.001c-2.265 0-6.29 1.364-6.29 7.325v1.195S3.55 14.96 3.55 17.468c0 .665.17 1.025.281 1.025.114 0 .902-.484 1.748-2.072 0 0-.18 2.197 1.904 3.967 0 0-1.77.495-1.77 1.182 0 .686 4.078.435 6.29.435 2.211 0 6.29.25 6.29-.435 0-.687-1.77-1.182-1.77-1.182 2.085-1.77 1.905-3.967 1.905-3.967.845 1.588 1.634 2.072 1.746 2.072.111 0 .283-.36.283-1.025 0-2.508-2.164-6.947-2.164-6.947V9.326c0-5.96-4.025-7.325-6.29-7.325h-.002z"/>
        </svg>
      ),
      color: '#12B7F5'
    },
    {
      name: '复制链接',
      icon: (
        <svg viewBox="0 0 24 24" width="32" height="32" fill={copied ? '#4CAF50' : '#fff'}>
          <path d="M3.9 12c0-1.71 1.39-3.1 3.1-3.1h4V7H7c-2.76 0-5 2.24-5 5s2.24 5 5 5h4v-1.9H7c-1.71 0-3.1-1.39-3.1-3.1zM8 13h8v-2H8v2zm9-6h-4v1.9h4c1.71 0 3.1 1.39 3.1 3.1s-1.39 3.1-3.1 3.1h-4V17h4c2.76 0 5-2.24 5-5s-2.24-5-5-5z"/>
        </svg>
      ),
      color: copied ? '#4CAF50' : '#fff',
      action: 'copy'
    },
    {
      name: '保存',
      icon: (
        <svg viewBox="0 0 24 24" width="32" height="32" fill="#fff">
          <path d="M19 12v7H5v-7H3v7c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2v-7h-2zm-6 .67l2.59-2.58L17 11.5l-5 5-5-5 1.41-1.41L11 12.67V3h2z"/>
        </svg>
      ),
      color: '#fff'
    }
  ];

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  const handleShare = async (option) => {
    if (option.action === 'copy') {
      try {
        const shareUrl = `${window.location.origin}/video/${video.id}`;
        await navigator.clipboard.writeText(shareUrl);
        setCopied(true);
        
        try {
          await videoApi.shareVideo(video.id);
          setShareCount(prev => prev + 1);
        } catch (error) {
          console.error('记录分享失败:', error);
        }
        
        setTimeout(() => {
          setCopied(false);
        }, 2000);
      } catch (error) {
        console.error('复制链接失败:', error);
      }
    } else {
      try {
        await videoApi.shareVideo(video.id);
        setShareCount(prev => prev + 1);
      } catch (error) {
        console.error('记录分享失败:', error);
      }
    }
  };

  const handleOverlayClick = (e) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  return (
    <div className="share-modal-overlay" onClick={handleOverlayClick}>
      <div className="share-modal slide-up">
        <div className="share-modal-header">
          <span className="share-title">分享到</span>
          <span className="share-count">{shareCount} 次分享</span>
        </div>

        <div className="share-options">
          {shareOptions.map((option, index) => (
            <div 
              key={index}
              className="share-option"
              onClick={() => handleShare(option)}
            >
              <div 
                className="share-icon"
                style={{ backgroundColor: `${option.color}20` }}
              >
                {option.icon}
              </div>
              <span className="share-name">{option.name}</span>
            </div>
          ))}
        </div>

        <div className="share-modal-footer">
          <button className="cancel-btn" onClick={onClose}>
            取消
          </button>
        </div>
      </div>
    </div>
  );
}

export default ShareModal;
