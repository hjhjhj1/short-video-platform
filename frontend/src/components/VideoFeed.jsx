import React, { useState, useRef, useEffect, useCallback } from 'react';
import VideoPlayer from './VideoPlayer';
import VideoActions from './VideoActions';
import VideoInfo from './VideoInfo';
import './VideoFeed.css';

function VideoFeed({ videos, initialIndex = 0 }) {
  const containerRef = useRef(null);
  const [currentIndex, setCurrentIndex] = useState(initialIndex);
  const [playingIndex, setPlayingIndex] = useState(initialIndex);
  const [hearts, setHearts] = useState([]);
  const [lastTapTime, setLastTapTime] = useState(0);
  
  const startY = useRef(0);
  const currentY = useRef(0);
  const isDragging = useRef(false);
  const touchId = useRef(null);

  const preloadIndices = useCallback((index) => {
    const indices = [index];
    if (index + 1 < videos.length) indices.push(index + 1);
    if (index + 2 < videos.length) indices.push(index + 2);
    return indices;
  }, [videos.length]);

  const handleTouchStart = useCallback((e) => {
    const touch = e.touches[0];
    touchId.current = touch.identifier;
    startY.current = touch.clientY;
    currentY.current = touch.clientY;
    isDragging.current = true;
  }, []);

  const handleTouchMove = useCallback((e) => {
    if (!isDragging.current) return;
    
    const touch = Array.from(e.touches).find(t => t.identifier === touchId.current);
    if (!touch) return;
    
    currentY.current = touch.clientY;
    
    const deltaY = currentY.current - startY.current;
    const container = containerRef.current;
    
    if (container) {
      const offset = deltaY * 0.5;
      const baseOffset = -currentIndex * 100;
      container.style.transform = `translateY(${baseOffset + (offset / container.offsetHeight) * 100}%)`;
    }
  }, [currentIndex]);

  const handleTouchEnd = useCallback(() => {
    if (!isDragging.current) return;
    isDragging.current = false;
    
    const deltaY = currentY.current - startY.current;
    const container = containerRef.current;
    
    if (Math.abs(deltaY) > 50) {
      if (deltaY > 0 && currentIndex > 0) {
        setCurrentIndex(prev => prev - 1);
      } else if (deltaY < 0 && currentIndex < videos.length - 1) {
        setCurrentIndex(prev => prev + 1);
      }
    }
    
    if (container) {
      container.style.transform = `translateY(-${currentIndex * 100}%)`;
    }
  }, [currentIndex, videos.length]);

  const handleMouseDown = useCallback((e) => {
    startY.current = e.clientY;
    currentY.current = e.clientY;
    isDragging.current = true;
  }, []);

  const handleMouseMove = useCallback((e) => {
    if (!isDragging.current) return;
    
    currentY.current = e.clientY;
    
    const deltaY = currentY.current - startY.current;
    const container = containerRef.current;
    
    if (container) {
      const offset = deltaY * 0.5;
      const baseOffset = -currentIndex * 100;
      container.style.transform = `translateY(${baseOffset + (offset / container.offsetHeight) * 100}%)`;
    }
  }, [currentIndex]);

  const handleMouseUp = useCallback(() => {
    if (!isDragging.current) return;
    isDragging.current = false;
    
    const deltaY = currentY.current - startY.current;
    const container = containerRef.current;
    
    if (Math.abs(deltaY) > 50) {
      if (deltaY > 0 && currentIndex > 0) {
        setCurrentIndex(prev => prev - 1);
      } else if (deltaY < 0 && currentIndex < videos.length - 1) {
        setCurrentIndex(prev => prev + 1);
      }
    }
    
    if (container) {
      container.style.transform = `translateY(-${currentIndex * 100}%)`;
    }
  }, [currentIndex, videos.length]);

  const handleDoubleTap = useCallback((e, video) => {
    const now = Date.now();
    const timeSinceLastTap = now - lastTapTime;
    
    if (timeSinceLastTap < 300) {
      const heartId = Date.now();
      const rect = e.currentTarget.getBoundingClientRect();
      const x = e.clientX || (rect.left + rect.width / 2);
      const y = e.clientY || (rect.top + rect.height / 2);
      
      setHearts(prev => [...prev, {
        id: heartId,
        x: x - rect.left,
        y: y - rect.top
      }]);
      
      setTimeout(() => {
        setHearts(prev => prev.filter(h => h.id !== heartId));
      }, 800);
      
      return true;
    }
    
    setLastTapTime(now);
    return false;
  }, [lastTapTime]);

  const handleVideoClick = useCallback((e, video) => {
    const isDoubleTap = handleDoubleTap(e, video);
    if (!isDoubleTap) {
    }
  }, [handleDoubleTap]);

  useEffect(() => {
    setPlayingIndex(currentIndex);
  }, [currentIndex]);

  useEffect(() => {
    const container = containerRef.current;
    if (container) {
      container.style.transform = `translateY(-${currentIndex * 100}%)`;
      container.style.transition = 'transform 0.3s ease-out';
    }
  }, [currentIndex]);

  useEffect(() => {
    const handleWheel = (e) => {
      if (e.deltaY > 50 && currentIndex < videos.length - 1) {
        setCurrentIndex(prev => prev + 1);
      } else if (e.deltaY < -50 && currentIndex > 0) {
        setCurrentIndex(prev => prev - 1);
      }
    };

    const container = containerRef.current;
    if (container) {
      container.addEventListener('wheel', handleWheel, { passive: true });
    }

    return () => {
      if (container) {
        container.removeEventListener('wheel', handleWheel);
      }
    };
  }, [currentIndex, videos.length]);

  const indicesToPreload = preloadIndices(currentIndex);

  if (!videos || videos.length === 0) {
    return (
      <div className="video-feed-empty">
        <p>暂无视频</p>
      </div>
    );
  }

  return (
    <div 
      className="video-feed-container"
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
      onMouseDown={handleMouseDown}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      onMouseLeave={handleMouseUp}
    >
      <div 
        ref={containerRef}
        className="video-feed"
        style={{ 
          transform: `translateY(-${currentIndex * 100}%)`,
          transition: 'transform 0.3s ease-out'
        }}
      >
        {videos.map((video, index) => (
          <div 
            key={video.id} 
            className="video-item"
            onClick={(e) => handleVideoClick(e, video)}
          >
            <VideoPlayer 
              video={video}
              isPlaying={playingIndex === index}
              preload={indicesToPreload.includes(index) ? 'auto' : 'metadata'}
              muted={true}
              loop={true}
            />
            
            <VideoInfo video={video} />
            
            <VideoActions 
              video={video} 
              showHeartAnimation={hearts.length > 0 && currentIndex === index}
            />

            {hearts.filter(h => currentIndex === index).map(heart => (
              <div
                key={heart.id}
                className="heart-animation-overlay"
                style={{
                  left: heart.x - 40,
                  top: heart.y - 40
                }}
              >
                <svg viewBox="0 0 24 24" width="80" height="80" fill="#fe2c55">
                  <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/>
                </svg>
              </div>
            ))}
          </div>
        ))}
      </div>
      
      <div className="scroll-indicator">
        <span>{currentIndex + 1} / {videos.length}</span>
      </div>
    </div>
  );
}

export default VideoFeed;
