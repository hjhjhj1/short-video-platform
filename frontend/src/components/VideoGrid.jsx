import React from 'react';
import { useNavigate } from 'react-router-dom';
import './VideoGrid.css';

function VideoGrid({ videos }) {
  const navigate = useNavigate();

  const formatViews = (views) => {
    if (views >= 10000) {
      return (views / 10000).toFixed(1) + 'w';
    }
    if (views >= 1000) {
      return (views / 1000).toFixed(1) + 'k';
    }
    return views.toString();
  };

  if (!videos || videos.length === 0) {
    return (
      <div className="video-grid-empty">
        <svg viewBox="0 0 24 24" width="48" height="48" fill="#666">
          <path d="M18 4l2 4h-3l-2-4h-2l2 4h-3l-2-4H8l2 4H7L5 4H4c-1.1 0-1.99.9-1.99 2L2 18c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V4h-4z"/>
        </svg>
        <p>暂无视频</p>
      </div>
    );
  }

  return (
    <div className="video-grid">
      {videos.map((video, index) => (
        <div 
          key={video.id || index} 
          className="video-grid-item"
          onClick={() => {
          }}
        >
          <div className="video-grid-cover">
            <img 
              src={video.cover} 
              alt={video.title} 
              loading="lazy"
            />
            {video.views !== undefined && (
              <div className="video-grid-views">
                <svg viewBox="0 0 24 24" width="14" height="14" fill="#fff">
                  <path d="M12 4.5C7 4.5 2.73 7.61 1 12c1.73 4.39 6 7.5 11 7.5s9.27-3.11 11-7.5c-1.73-4.39-6-7.5-11-7.5zM12 17c-2.76 0-5-2.24-5-5s2.24-5 5-5 5 2.24 5 5-2.24 5-5 5zm0-8c-1.66 0-3 1.34-3 3s1.34 3 3 3 3-1.34 3-3-1.34-3-3-3z"/>
                </svg>
                {formatViews(video.views)}
              </div>
            )}
            {video.duration && (
              <div className="video-grid-duration">
                {Math.floor(video.duration / 60)}:{(video.duration % 60).toString().padStart(2, '0')}
              </div>
            )}
          </div>
          {video.title && (
            <div className="video-grid-title">
              {video.title}
            </div>
          )}
        </div>
      ))}
    </div>
  );
}

export default VideoGrid;
