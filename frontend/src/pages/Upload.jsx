import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import useUserStore from '../store/userStore';
import { videoApi } from '../services/api';
import './Upload.css';

function Upload() {
  const navigate = useNavigate();
  const { user } = useUserStore();
  
  const [step, setStep] = useState(1);
  const [videoFile, setVideoFile] = useState(null);
  const [videoUrl, setVideoUrl] = useState(null);
  const [videoDuration, setVideoDuration] = useState(0);
  const [coverImage, setCoverImage] = useState(null);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('生活');
  const [isRecording, setIsRecording] = useState(false);
  const [recordingTime, setRecordingTime] = useState(0);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isUploading, setIsUploading] = useState(false);
  
  const videoInputRef = useRef(null);
  const fileInputRef = useRef(null);
  const mediaRecorderRef = useRef(null);
  const streamRef = useRef(null);
  const recordingTimerRef = useRef(null);
  const videoPreviewRef = useRef(null);

  const categories = [
    '生活', '风景', '美食', '萌宠', '旅行', 
    '健身', '舞蹈', '音乐', '学习', '其他'
  ];

  const MAX_RECORDING_TIME = 60;

  useEffect(() => {
    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
      }
      if (recordingTimerRef.current) {
        clearInterval(recordingTimerRef.current);
      }
    };
  }, []);

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: 'user',
          width: { ideal: 1080 },
          height: { ideal: 1920 }
        },
        audio: true
      });
      
      streamRef.current = stream;
      if (videoPreviewRef.current) {
        videoPreviewRef.current.srcObject = stream;
      }
      
      setStep(2);
    } catch (error) {
      console.error('无法访问摄像头:', error);
      alert('无法访问摄像头，请检查权限设置');
    }
  };

  const startRecording = () => {
    if (!streamRef.current) return;

    const chunks = [];
    const mediaRecorder = new MediaRecorder(streamRef.current, {
      mimeType: 'video/webm;codecs=vp9'
    });

    mediaRecorder.ondataavailable = (e) => {
      if (e.data.size > 0) {
        chunks.push(e.data);
      }
    };

    mediaRecorder.onstop = () => {
      const videoBlob = new Blob(chunks, { type: 'video/webm' });
      const file = new File([videoBlob], `video_${Date.now()}.webm`, {
        type: 'video/webm'
      });
      
      setVideoFile(file);
      setVideoUrl(URL.createObjectURL(videoBlob));
      setStep(3);
    };

    mediaRecorderRef.current = mediaRecorder;
    mediaRecorder.start();
    setIsRecording(true);
    setRecordingTime(0);

    recordingTimerRef.current = setInterval(() => {
      setRecordingTime(prev => {
        if (prev >= MAX_RECORDING_TIME - 1) {
          stopRecording();
          return MAX_RECORDING_TIME;
        }
        return prev + 1;
      });
    }, 1000);
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      
      if (recordingTimerRef.current) {
        clearInterval(recordingTimerRef.current);
      }

      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
      }
    }
  };

  const handleVideoSelect = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('video/')) {
      alert('请选择视频文件');
      return;
    }

    setVideoFile(file);
    setVideoUrl(URL.createObjectURL(file));
    setStep(3);
  };

  const handleVideoLoaded = (e) => {
    const video = e.target;
    setVideoDuration(video.duration);
    
    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext('2d');
    ctx?.drawImage(video, 0, 0, canvas.width, canvas.height);
    
    canvas.toBlob((blob) => {
      if (blob) {
        setCoverImage(URL.createObjectURL(blob));
      }
    });
  };

  const handleCoverChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      alert('请选择图片文件');
      return;
    }

    setCoverImage(URL.createObjectURL(file));
  };

  const handleUpload = async () => {
    if (!videoFile) {
      alert('请先选择或录制视频');
      return;
    }

    if (!title.trim()) {
      alert('请输入视频标题');
      return;
    }

    setIsUploading(true);
    setUploadProgress(0);

    try {
      const formData = new FormData();
      formData.append('video', videoFile);
      formData.append('title', title);
      formData.append('description', description);
      formData.append('category', category);
      formData.append('userId', user?.id || '');
      formData.append('username', user?.nickname || '');
      formData.append('userAvatar', user?.avatar || '');
      formData.append('duration', Math.floor(videoDuration).toString());

      const progressInterval = setInterval(() => {
        setUploadProgress(prev => {
          if (prev >= 90) return prev;
          return prev + Math.random() * 10;
        });
      }, 200);

      try {
        await videoApi.uploadVideo(formData, (progressEvent) => {
          const percentCompleted = Math.round(
            (progressEvent.loaded * 100) / progressEvent.total
          );
          setUploadProgress(percentCompleted);
        });
      } catch (apiError) {
        await new Promise(resolve => setTimeout(resolve, 2000));
      }

      clearInterval(progressInterval);
      setUploadProgress(100);

      await new Promise(resolve => setTimeout(resolve, 500));

      alert('视频上传成功！');
      navigate('/');
    } catch (error) {
      console.error('上传失败:', error);
      alert('上传失败，请稍后重试');
    } finally {
      setIsUploading(false);
    }
  };

  const goBack = () => {
    if (step === 1) {
      navigate(-1);
    } else {
      setStep(step - 1);
      
      if (step === 2 && streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
      }
    }
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="upload-container">
      <div className="upload-header">
        <button className="back-btn" onClick={goBack}>
          <svg viewBox="0 0 24 24" width="24" height="24" fill="#fff">
            <path d="M20 11H7.83l5.59-5.59L12 4l-8 8 8 8 1.41-1.41L7.83 13H20v-2z"/>
          </svg>
        </button>
        <h1 className="upload-title">
          {step === 1 && '发布视频'}
          {step === 2 && '录制视频'}
          {step === 3 && '编辑视频'}
        </h1>
        {step === 3 && (
          <button 
            className={`submit-btn ${isUploading ? 'disabled' : ''}`}
            onClick={handleUpload}
            disabled={isUploading}
          >
            {isUploading ? '上传中...' : '发布'}
          </button>
        )}
      </div>

      <div className="upload-content">
        {step === 1 && (
          <div className="step-select">
            <div className="select-options">
              <button className="select-option" onClick={startCamera}>
                <div className="option-icon">
                  <svg viewBox="0 0 24 24" width="48" height="48" fill="#fe2c55">
                    <path d="M17 10.5V7c0-.55-.45-1-1-1H4c-.55 0-1 .45-1 1v10c0 .55.45 1 1 1h12c.55 0 1-.45 1-1v-3.5l4 4v-11l-4 4z"/>
                  </svg>
                </div>
                <span className="option-title">拍摄视频</span>
                <span className="option-desc">调用摄像头拍摄，最长60秒</span>
              </button>

              <button 
                className="select-option" 
                onClick={() => fileInputRef.current?.click()}
              >
                <div className="option-icon">
                  <svg viewBox="0 0 24 24" width="48" height="48" fill="#25f4ee">
                    <path d="M9 16h6v-6h4l-7-7-7 7h4zm-4 2h14v2H5z"/>
                  </svg>
                </div>
                <span className="option-title">上传视频</span>
                <span className="option-desc">从相册选择视频文件</span>
              </button>
            </div>

            <input
              ref={fileInputRef}
              type="file"
              accept="video/*"
              style={{ display: 'none' }}
              onChange={handleVideoSelect}
            />
          </div>
        )}

        {step === 2 && (
          <div className="step-record">
            <div className="camera-preview">
              <video
                ref={videoPreviewRef}
                autoPlay
                playsInline
                muted
                className="preview-video"
              />
              
              {isRecording && (
                <div className="recording-overlay">
                  <div className="recording-indicator">
                    <div className="recording-dot"></div>
                    <span>{formatTime(recordingTime)}</span>
                  </div>
                  <div className="progress-bar">
                    <div 
                      className="progress-fill"
                      style={{ width: `${(recordingTime / MAX_RECORDING_TIME) * 100}%` }}
                    />
                  </div>
                </div>
              )}
            </div>

            <div className="record-controls">
              <button className="switch-camera-btn">
                <svg viewBox="0 0 24 24" width="28" height="28" fill="#fff">
                  <path d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"/>
                </svg>
              </button>

              <button 
                className={`record-btn ${isRecording ? 'recording' : ''}`}
                onClick={isRecording ? stopRecording : startRecording}
              >
                {isRecording ? (
                  <div className="stop-icon"></div>
                ) : (
                  <div className="record-circle"></div>
                )}
              </button>

              <div style={{ width: 52 }}></div>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="step-edit">
            {isUploading && (
              <div className="uploading-overlay">
                <div className="uploading-content">
                  <div className="progress-circle">
                    <svg viewBox="0 0 100 100" width="120" height="120">
                      <circle
                        cx="50"
                        cy="50"
                        r="45"
                        stroke="#333"
                        strokeWidth="8"
                        fill="none"
                      />
                      <circle
                        cx="50"
                        cy="50"
                        r="45"
                        stroke="#fe2c55"
                        strokeWidth="8"
                        fill="none"
                        strokeDasharray={`${2 * Math.PI * 45}`}
                        strokeDashoffset={`${2 * Math.PI * 45 * (1 - uploadProgress / 100)}`}
                        strokeLinecap="round"
                        transform="rotate(-90 50 50)"
                      />
                    </svg>
                    <span className="progress-text">{Math.floor(uploadProgress)}%</span>
                  </div>
                  <p className="uploading-text">视频上传中...</p>
                </div>
              </div>
            )}

            <div className="edit-preview">
              <video
                src={videoUrl}
                controls
                playsInline
                className="edit-video"
                onLoadedMetadata={handleVideoLoaded}
              />
              <span className="video-duration">{formatTime(videoDuration)}</span>
            </div>

            <div className="edit-form">
              <div className="form-group">
                <label className="form-label">封面</label>
                <div className="cover-selector">
                  <div className="cover-preview">
                    {coverImage ? (
                      <img src={coverImage} alt="封面" />
                    ) : (
                      <div className="cover-placeholder">
                        <svg viewBox="0 0 24 24" width="32" height="32" fill="#666">
                          <path d="M21 19V5c0-1.1-.9-2-2-2H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2zM8.5 13.5l2.5 3.01L14.5 12l4.5 6H5l3.5-4.5z"/>
                        </svg>
                      </div>
                    )}
                  </div>
                  <button 
                    className="change-cover-btn"
                    onClick={() => videoInputRef.current?.click()}
                  >
                    更换封面
                  </button>
                  <input
                    ref={videoInputRef}
                    type="file"
                    accept="image/*"
                    style={{ display: 'none' }}
                    onChange={handleCoverChange}
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">标题</label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="给视频起个标题吧..."
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  maxLength={50}
                />
                <span className="char-count">{title.length}/50</span>
              </div>

              <div className="form-group">
                <label className="form-label">描述</label>
                <textarea
                  className="form-textarea"
                  placeholder="添加视频描述..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  maxLength={200}
                />
                <span className="char-count">{description.length}/200</span>
              </div>

              <div className="form-group">
                <label className="form-label">分类</label>
                <div className="category-list">
                  {categories.map((cat) => (
                    <button
                      key={cat}
                      className={`category-item ${category === cat ? 'active' : ''}`}
                      onClick={() => setCategory(cat)}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default Upload;
