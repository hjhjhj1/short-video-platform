import React, { useRef, useEffect, useState, useCallback } from 'react';
import './VideoPlayer.css';

function VideoPlayer({ 
  video, 
  isPlaying, 
  onReady, 
  onEnded, 
  preload = 'metadata',
  muted = true,
  loop = false
}) {
  const videoRef = useRef(null);
  const [progress, setProgress] = useState(0);
  const [duration, setDuration] = useState(0);
  const [currentTime, setCurrentTime] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showControls, setShowControls] = useState(true);
  const controlsTimeoutRef = useRef(null);

  const formatTime = (seconds) => {
    if (isNaN(seconds)) return '00:00';
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const handleTimeUpdate = useCallback(() => {
    if (videoRef.current && !isDragging) {
      const current = videoRef.current.currentTime;
      const dur = videoRef.current.duration;
      setCurrentTime(current);
      setProgress((current / dur) * 100 || 0);
    }
  }, [isDragging]);

  const handleLoadedMetadata = useCallback(() => {
    if (videoRef.current) {
      setDuration(videoRef.current.duration);
      onReady && onReady();
    }
  }, [onReady]);

  const handleProgressClick = useCallback((e) => {
    if (!videoRef.current) return;
    
    const rect = e.currentTarget.getBoundingClientRect();
    const percent = (e.clientX - rect.left) / rect.width;
    const newTime = percent * videoRef.current.duration;
    
    videoRef.current.currentTime = newTime;
    setCurrentTime(newTime);
    setProgress(percent * 100);
  }, []);

  const handleProgressMouseDown = useCallback(() => {
    setIsDragging(true);
  }, []);

  const handleProgressMouseMove = useCallback((e) => {
    if (!isDragging || !videoRef.current) return;
    
    const rect = e.currentTarget.getBoundingClientRect();
    const percent = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    const newTime = percent * videoRef.current.duration;
    
    videoRef.current.currentTime = newTime;
    setCurrentTime(newTime);
    setProgress(percent * 100);
  }, [isDragging]);

  const handleProgressMouseUp = useCallback(() => {
    setIsDragging(false);
  }, []);

  const toggleFullscreen = useCallback(() => {
    if (!document.fullscreenElement) {
      const container = videoRef.current?.parentElement;
      if (container) {
        container.requestFullscreen().catch((err) => {
          console.log('全屏请求失败:', err);
        });
        setIsFullscreen(true);
      }
    } else {
      document.exitFullscreen().catch((err) => {
        console.log('退出全屏失败:', err);
      });
      setIsFullscreen(false);
    }
  }, []);

  const toggleControls = useCallback(() => {
    setShowControls(prev => !prev);
    
    if (controlsTimeoutRef.current) {
      clearTimeout(controlsTimeoutRef.current);
    }
    
    if (!showControls) {
      setShowControls(true);
      controlsTimeoutRef.current = setTimeout(() => {
        setShowControls(false);
      }, 3000);
    }
  }, [showControls]);

  useEffect(() => {
    if (videoRef.current) {
      if (isPlaying) {
        videoRef.current.play().catch((err) => {
          console.log('自动播放失败:', err);
        });
      } else {
        videoRef.current.pause();
      }
    }
  }, [isPlaying]);

  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };
    
    document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () => {
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
    };
  }, []);

  return (
    <div className="video-player" onClick={toggleControls}>
      <video
        ref={videoRef}
        src={video?.videoUrl}
        poster={video?.coverUrl}
        className="video-element"
        preload={preload}
        muted={muted}
        loop={loop}
        playsInline
        webkit-playsinline="true"
        onTimeUpdate={handleTimeUpdate}
        onLoadedMetadata={handleLoadedMetadata}
        onEnded={onEnded}
      />
      
      {showControls && (
        <div className="video-controls fade-in">
          <div 
            className="progress-bar-container"
            onClick={handleProgressClick}
            onMouseDown={handleProgressMouseDown}
            onMouseMove={handleProgressMouseMove}
            onMouseUp={handleProgressMouseUp}
            onMouseLeave={handleProgressMouseUp}
          >
            <div className="progress-bar">
              <div 
                className="progress-bar-fill"
                style={{ width: `${progress}%` }}
              />
              <div 
                className="progress-bar-thumb"
                style={{ left: `calc(${progress}% - 6px)` }}
              />
            </div>
          </div>
          
          <div className="controls-bottom">
            <span className="time-display">
              {formatTime(currentTime)} / {formatTime(duration)}
            </span>
            
            <button 
              className="fullscreen-btn"
              onClick={(e) => {
                e.stopPropagation();
                toggleFullscreen();
              }}
            >
              {isFullscreen ? (
                <svg viewBox="0 0 24 24" width="24" height="24" fill="#fff">
                  <path d="M5 16h3v3h2v-5H5v2zm3-8H5v2h5V5H8v3zm6 11h2v-3h3v-2h-5v5zm2-11V5h-2v5h5V8h-3z"/>
                </svg>
              ) : (
                <svg viewBox="0 0 24 24" width="24" height="24" fill="#fff">
                  <path d="M7 14H5v5h5v-2H7v-3zm-2-4h2V7h3V5H5v5zm12 7h-3v2h5v-5h-2v3zM14 5v2h3v3h2V5h-5z"/>
                </svg>
              )}
            </button>
          </div>
        </div>
      )}
      
      {!isPlaying && (
        <div className="video-play-overlay" onClick={(e) => e.stopPropagation()}>
          <svg viewBox="0 0 24 24" width="48" height="48" fill="#fff" opacity="0.8">
            <path d="M8 5v14l11-7z"/>
          </svg>
        </div>
      )}
    </div>
  );
}

export default VideoPlayer;
