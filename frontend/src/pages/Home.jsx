import React, { useState, useEffect } from 'react';
import VideoFeed from '../components/VideoFeed';
import { videoApi } from '../services/api';
import './Home.css';

function Home() {
  const [videos, setVideos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('recommend');

  useEffect(() => {
    loadVideos();
  }, []);

  const loadVideos = async () => {
    try {
      setLoading(true);
      
      const mockVideos = generateMockVideos();
      setVideos(mockVideos);
      
    } catch (error) {
      console.error('加载视频失败:', error);
      
      const mockVideos = generateMockVideos();
      setVideos(mockVideos);
    } finally {
      setLoading(false);
    }
  };

  const generateMockVideos = () => {
    const topics = [
      { title: '今天的日落太美了', category: '风景', description: '分享今天看到的美丽日落' },
      { title: '健身打卡第30天', category: '健身', description: '坚持健身一个月，看看变化' },
      { title: '这家火锅店超好吃', category: '美食', description: '探店发现的宝藏火锅店' },
      { title: '我的猫又在拆家了', category: '萌宠', description: '记录猫咪的日常捣蛋' },
      { title: '周末去爬山啦', category: '旅行', description: '周末户外徒步登山记录' },
      { title: '学做一道新菜', category: '美食', description: '跟着教程学习做红烧排骨' },
      { title: '瑜伽拉伸教学', category: '健身', description: '10分钟睡前拉伸放松' },
      { title: '狗狗第一次看到雪', category: '萌宠', description: '冬天第一次下雪，狗狗的反应' },
      { title: '海边日出全程', category: '风景', description: '凌晨4点起来看海上日出' },
      { title: '城市夜景航拍', category: '风景', description: '无人机航拍城市夜景' },
      { title: '自制奶茶教程', category: '美食', description: '在家也能做的珍珠奶茶' },
      { title: '腹肌训练计划', category: '健身', description: '每天15分钟，练出马甲线' },
      { title: '猫咪睡姿大赏', category: '萌宠', description: '我家猫的各种奇怪睡姿' },
      { title: '古镇一日游', category: '旅行', description: '探访江南水乡古镇' },
      { title: '咖啡拉花初体验', category: '美食', description: '学习制作心形拉花' },
      { title: '街头舞蹈表演', category: '才艺', description: '偶遇街头舞蹈达人' },
      { title: '星空延时摄影', category: '风景', description: '拍摄夏夜银河星空' },
      { title: '生日惊喜vlog', category: '生活', description: '给闺蜜准备生日惊喜' },
      { title: '滑雪初体验', category: '运动', description: '第一次滑雪的狼狈瞬间' },
      { title: '治愈系云朵', category: '风景', description: '抬头看天上的云朵' }
    ];

    const users = [
      { id: 'user1', name: '小明同学', avatar: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=可爱%20年轻%20亚洲%20男孩%20头像%20卡通风格&image_size=square' },
      { id: 'user2', name: '旅行达人Lisa', avatar: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=年轻%20亚洲%20女性%20旅行者%20头像%20微笑&image_size=square' },
      { id: 'user3', name: '美食探店阿杰', avatar: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=亚洲%20男性%20厨师%20头像%20微笑&image_size=square' },
      { id: 'user4', name: '健身教练王哥', avatar: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=强壮%20亚洲%20男性%20健身%20头像&image_size=square' },
      { id: 'user5', name: '宠物萌宠小雪', avatar: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=年轻%20亚洲%20女性%20抱着%20猫咪%20头像&image_size=square' }
    ];

    return topics.map((topic, index) => {
      const user = users[index % users.length];
      return {
        id: `video-${index}`,
        title: topic.title,
        description: topic.description,
        category: topic.category,
        videoUrl: 'https://sample-videos.com/video123/mp4/720/big_buck_bunny_720p_1mb.mp4',
        coverUrl: `https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=${encodeURIComponent(topic.title)}%20短视频%20封面%20竖屏&image_size=portrait_9_16`,
        userId: user.id,
        username: user.name,
        userAvatar: user.avatar,
        likes: Math.floor(Math.random() * 50000) + 100,
        comments: Math.floor(Math.random() * 2000) + 10,
        shares: Math.floor(Math.random() * 500) + 5,
        collections: Math.floor(Math.random() * 1000) + 20,
        duration: Math.floor(Math.random() * 30) + 10,
        createdAt: new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000).toISOString(),
        likedBy: [],
        collectedBy: []
      };
    });
  };

  const tabs = [
    { id: 'follow', label: '关注' },
    { id: 'recommend', label: '推荐' }
  ];

  if (loading) {
    return (
      <div className="home-container">
        <div className="home-loading">
          <div className="loading-spinner"></div>
          <p>加载中...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="home-container">
      <div className="home-header">
        <div className="header-tabs">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              className={`header-tab ${activeTab === tab.id ? 'active' : ''}`}
              onClick={() => setActiveTab(tab.id)}
            >
              {tab.label}
            </button>
          ))}
        </div>
        
        <button className="search-btn">
          <svg viewBox="0 0 24 24" width="24" height="24" fill="#fff">
            <path d="M15.5 14h-.79l-.28-.27C15.41 12.59 16 11.11 16 9.5 16 5.91 13.09 3 9.5 3S3 5.91 3 9.5 5.91 16 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z"/>
          </svg>
        </button>
      </div>

      <div className="home-content">
        {videos.length > 0 ? (
          <VideoFeed videos={videos} initialIndex={0} />
        ) : (
          <div className="no-videos">
            <svg viewBox="0 0 24 24" width="64" height="64" fill="#666">
              <path d="M18 4l2 4h-3l-2-4h-2l2 4h-3l-2-4H8l2 4H7L5 4H4c-1.1 0-1.99.9-1.99 2L2 18c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V4h-4z"/>
            </svg>
            <p>暂无视频</p>
          </div>
        )}
      </div>
    </div>
  );
}

export default Home;
