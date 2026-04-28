import React from 'react';
import './VideoInfo.css';

function VideoInfo({ video }) {
  if (!video) return null;

  return (
    <div className="video-info">
      <div className="video-user">
        <span className="username">@{video.username}</span>
      </div>
      
      <div className="video-title">
        {video.title}
      </div>
      
      {video.description && (
        <div className="video-description">
          {video.description}
        </div>
      )}
      
      <div className="video-music">
        <span className="music-icon">
          <svg viewBox="0 0 24 24" width="16" height="16" fill="#fff">
            <path d="M12 3v10.55c-.59-.34-1.27-.55-2-.55-2.21 0-4 1.79-4 4s1.79 4 4 4 4-1.79 4-4V7h4V3h-6z"/>
          </svg>
        </span>
        <span className="music-text">原声 - @{video.username}</span>
      </div>
    </div>
  );
}

export default VideoInfo;
