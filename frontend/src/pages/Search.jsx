import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { videoApi } from '../services/api';
import VideoGrid from '../components/VideoGrid';
import './Search.css';

function Search() {
  const navigate = useNavigate();
  const [searchText, setSearchText] = useState('');
  const [activeTab, setActiveTab] = useState('videos');
  const [searchResults, setSearchResults] = useState([]);
  const [hotCategories, setHotCategories] = useState([
    { id: 'hot', name: '热门', icon: '🔥' },
    { id: 'food', name: '美食', icon: '🍜' },
    { id: 'travel', name: '旅行', icon: '✈️' },
    { id: 'pet', name: '萌宠', icon: '🐱' },
    { id: 'fitness', name: '健身', icon: '💪' },
    { id: 'dance', name: '舞蹈', icon: '💃' },
    { id: 'music', name: '音乐', icon: '🎵' },
    { id: 'beauty', name: '美妆', icon: '💄' }
  ]);
  const [hotSearches, setHotSearches] = useState([
    '日落视频',
    '健身打卡',
    '美食探店',
    '猫咪日常',
    '旅行vlog',
    '瑜伽教程',
    '穿搭分享',
    '搞笑视频'
  ]);
  const [searchHistory, setSearchHistory] = useState([]);
  const [loading, setLoading] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);

  useEffect(() => {
    const history = localStorage.getItem('searchHistory');
    if (history) {
      setSearchHistory(JSON.parse(history));
    }
  }, []);

  const handleSearch = async () => {
    if (!searchText.trim()) return;

    setLoading(true);
    setHasSearched(true);

    try {
      const updatedHistory = [searchText, ...searchHistory.filter(h => h !== searchText)].slice(0, 10);
      setSearchHistory(updatedHistory);
      localStorage.setItem('searchHistory', JSON.stringify(updatedHistory));

      try {
        const response = await videoApi.getVideos({ 
          title: searchText 
        });
        if (response.success) {
          setSearchResults(response.data.videos);
        }
      } catch (apiError) {
        const mockResults = generateMockResults(searchText);
        setSearchResults(mockResults);
      }
    } catch (error) {
      console.error('搜索失败:', error);
    } finally {
      setLoading(false);
    }
  };

  const generateMockResults = (keyword) => {
    const titles = [
      `${keyword}真的太美了`,
      `带你看不一样的${keyword}`,
      `这才是真正的${keyword}`,
      `${keyword}打卡第100天`,
      `发现一个宝藏${keyword}`,
      `${keyword}日常记录`,
      `超治愈的${keyword}`,
      `${keyword}教程分享`,
      `${keyword}vlog`,
      `${keyword}挑战`
    ];

    return titles.slice(0, Math.floor(Math.random() * 6) + 3).map((title, index) => ({
      id: `search-${index}`,
      title,
      cover: `https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=${encodeURIComponent(title)}%20短视频%20封面&image_size=portrait_9_16`,
      views: Math.floor(Math.random() * 50000) + 1000,
      duration: Math.floor(Math.random() * 30) + 10
    }));
  };

  const handleHotSearchClick = (text) => {
    setSearchText(text);
  };

  const handleCategoryClick = (category) => {
    setSearchText(category.name);
  };

  const clearHistory = () => {
    setSearchHistory([]);
    localStorage.removeItem('searchHistory');
  };

  const tabs = [
    { id: 'videos', name: '视频' },
    { id: 'users', name: '用户' }
  ];

  return (
    <div className="search-container">
      <div className="search-header">
        <button className="back-btn" onClick={() => navigate(-1)}>
          <svg viewBox="0 0 24 24" width="24" height="24" fill="#fff">
            <path d="M20 11H7.83l5.59-5.59L12 4l-8 8 8 8 1.41-1.41L7.83 13H20v-2z"/>
          </svg>
        </button>

        <div className="search-input-wrapper">
          <svg className="search-icon" viewBox="0 0 24 24" width="18" height="18" fill="#808080">
            <path d="M15.5 14h-.79l-.28-.27C15.41 12.59 16 11.11 16 9.5 16 5.91 13.09 3 9.5 3S3 5.91 3 9.5 5.91 16 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z"/>
          </svg>
          <input
            type="text"
            className="search-input"
            placeholder="搜索视频、用户..."
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                handleSearch();
              }
            }}
            autoFocus
          />
          {searchText && (
            <button 
              className="clear-btn"
              onClick={() => setSearchText('')}
            >
              <svg viewBox="0 0 24 24" width="16" height="16" fill="#808080">
                <path d="M12 2C6.47 2 2 6.47 2 12s4.47 10 10 10 10-4.47 10-10S17.53 2 12 2zm5 13.59L15.59 17 12 13.41 8.41 17 7 15.59 10.59 12 7 8.41 8.41 7 12 10.59 15.59 7 17 8.41 13.41 12 17 15.59z"/>
              </svg>
            </button>
          )}
        </div>

        <button 
          className="search-btn"
          onClick={handleSearch}
        >
          搜索
        </button>
      </div>

      {hasSearched ? (
        <div className="search-results">
          <div className="results-tabs">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                className={`results-tab ${activeTab === tab.id ? 'active' : ''}`}
                onClick={() => setActiveTab(tab.id)}
              >
                {tab.name}
              </button>
            ))}
          </div>

          {loading ? (
            <div className="search-loading">
              <div className="loading-spinner"></div>
              <p>搜索中...</p>
            </div>
          ) : (
            activeTab === 'videos' ? (
              searchResults.length > 0 ? (
                <div className="results-content">
                  <p className="results-count">共找到 {searchResults.length} 个视频</p>
                  <VideoGrid videos={searchResults} />
                </div>
              ) : (
                <div className="no-results">
                  <svg viewBox="0 0 24 24" width="64" height="64" fill="#666">
                    <path d="M15.5 14h-.79l-.28-.27C15.41 12.59 16 11.11 16 9.5 16 5.91 13.09 3 9.5 3S3 5.91 3 9.5 5.91 16 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z"/>
                  </svg>
                  <p>没有找到相关视频</p>
                  <p className="hint">换个关键词试试吧</p>
                </div>
              )
            ) : (
                <div className="no-results">
                  <svg viewBox="0 0 24 24" width="64" height="64" fill="#666">
                    <path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"/>
                  </svg>
                  <p>用户搜索功能开发中</p>
                </div>
              )
            )}
        </div>
      ) : (
        <div className="search-suggestions">
          {searchHistory.length > 0 && (
            <div className="suggestion-section">
              <div className="section-header">
                <span className="section-title">搜索历史</span>
                <button className="clear-history-btn" onClick={clearHistory}>
                  <svg viewBox="0 0 24 24" width="16" height="16" fill="#808080">
                    <path d="M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z"/>
                  </svg>
                </button>
              </div>
              <div className="history-tags">
                {searchHistory.map((history, index) => (
                  <button
                    key={index}
                    className="history-tag"
                    onClick={() => setSearchText(history)}
                  >
                    {history}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="suggestion-section">
            <span className="section-title">热门分类</span>
            <div className="category-grid">
              {hotCategories.map((category) => (
                <button
                  key={category.id}
                  className="category-item"
                  onClick={() => handleCategoryClick(category)}
                >
                  <span className="category-icon">{category.icon}</span>
                  <span className="category-name">{category.name}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="suggestion-section">
            <span className="section-title">热门搜索</span>
            <div className="hot-tags">
              {hotSearches.map((search, index) => (
                <button
                  key={index}
                  className={`hot-tag ${index < 3 ? 'top' : ''}`}
                  onClick={() => handleHotSearchClick(search)}
                >
                  {index < 3 && <span className="hot-rank">{index + 1}</span>}
                  {search}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Search;
