const express = require('express');
const multer = require('multer');
const path = require('path');
const data = require('../data/mockData');

const router = express.Router();

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, path.join(__dirname, '../uploads'));
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({
  storage: storage,
  limits: { fileSize: 500 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const allowedTypes = /mp4|mov|avi|mkv|webm/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);
    if (mimetype && extname) {
      return cb(null, true);
    }
    cb(new Error('只支持视频文件上传'));
  }
});

router.get('/', (req, res) => {
  try {
    const { page = 1, limit = 10, category, userId } = req.query;

    let videos = [...data.videos];

    if (category) {
      videos = videos.filter(v => v.category === category);
    }

    if (userId) {
      videos = videos.filter(v => v.userId === userId);
    }

    const startIndex = (page - 1) * limit;
    const endIndex = startIndex + parseInt(limit);
    const paginatedVideos = videos.slice(startIndex, endIndex);

    res.json({
      success: true,
      data: {
        videos: paginatedVideos,
        total: videos.length,
        page: parseInt(page),
        limit: parseInt(limit),
        totalPages: Math.ceil(videos.length / limit)
      }
    });
  } catch (error) {
    console.error('获取视频列表错误:', error);
    res.status(500).json({
      success: false,
      message: '服务器错误'
    });
  }
});

router.get('/feed', (req, res) => {
  try {
    const { limit = 10, cursor = 0 } = req.query;

    const shuffled = [...data.videos].sort(() => Math.random() - 0.5);
    const startIndex = parseInt(cursor);
    const endIndex = startIndex + parseInt(limit);
    const feedVideos = shuffled.slice(startIndex, endIndex);

    res.json({
      success: true,
      data: {
        videos: feedVideos,
        nextCursor: endIndex < data.videos.length ? endIndex : null,
        hasMore: endIndex < data.videos.length
      }
    });
  } catch (error) {
    console.error('获取视频流错误:', error);
    res.status(500).json({
      success: false,
      message: '服务器错误'
    });
  }
});

router.get('/:id', (req, res) => {
  try {
    const videoId = req.params.id;
    const video = data.videos.find(v => v.id === videoId);

    if (!video) {
      return res.status(404).json({
        success: false,
        message: '视频不存在'
      });
    }

    const videoComments = data.comments.filter(c => c.videoId === videoId);

    res.json({
      success: true,
      data: {
        ...video,
        comments: videoComments
      }
    });
  } catch (error) {
    console.error('获取视频详情错误:', error);
    res.status(500).json({
      success: false,
      message: '服务器错误'
    });
  }
});

router.post('/upload', upload.single('video'), (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: '请选择视频文件'
      });
    }

    const { title, description, category, userId, username, userAvatar } = req.body;

    const newVideo = {
      id: data.generateId(),
      title: title || '无标题',
      description: description || '',
      category: category || '生活',
      videoUrl: `/uploads/${req.file.filename}`,
      coverUrl: req.body.coverUrl || `https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=${encodeURIComponent(title || '视频封面')}&image_size=portrait_9_16`,
      userId: userId,
      username: username || '匿名用户',
      userAvatar: userAvatar || '',
      likes: 0,
      comments: 0,
      shares: 0,
      collections: 0,
      duration: parseInt(req.body.duration) || 15,
      createdAt: new Date().toISOString(),
      likedBy: [],
      collectedBy: []
    };

    data.videos.unshift(newVideo);

    res.json({
      success: true,
      message: '视频上传成功',
      data: newVideo
    });
  } catch (error) {
    console.error('视频上传错误:', error);
    res.status(500).json({
      success: false,
      message: '服务器错误'
    });
  }
});

router.post('/:id/like', (req, res) => {
  try {
    const videoId = req.params.id;
    const { userId } = req.body;

    const videoIndex = data.videos.findIndex(v => v.id === videoId);
    if (videoIndex === -1) {
      return res.status(404).json({
        success: false,
        message: '视频不存在'
      });
    }

    const video = data.videos[videoIndex];

    if (video.likedBy.includes(userId)) {
      return res.status(400).json({
        success: false,
        message: '已经点赞了'
      });
    }

    video.likedBy.push(userId);
    video.likes++;

    const userIndex = data.users.findIndex(u => u.id === video.userId);
    if (userIndex !== -1) {
      data.users[userIndex].likes++;
    }

    res.json({
      success: true,
      message: '点赞成功',
      data: { likes: video.likes }
    });
  } catch (error) {
    console.error('点赞错误:', error);
    res.status(500).json({
      success: false,
      message: '服务器错误'
    });
  }
});

router.post('/:id/unlike', (req, res) => {
  try {
    const videoId = req.params.id;
    const { userId } = req.body;

    const videoIndex = data.videos.findIndex(v => v.id === videoId);
    if (videoIndex === -1) {
      return res.status(404).json({
        success: false,
        message: '视频不存在'
      });
    }

    const video = data.videos[videoIndex];

    if (!video.likedBy.includes(userId)) {
      return res.status(400).json({
        success: false,
        message: '还未点赞'
      });
    }

    video.likedBy = video.likedBy.filter(id => id !== userId);
    video.likes--;

    const userIndex = data.users.findIndex(u => u.id === video.userId);
    if (userIndex !== -1 && data.users[userIndex].likes > 0) {
      data.users[userIndex].likes--;
    }

    res.json({
      success: true,
      message: '取消点赞成功',
      data: { likes: video.likes }
    });
  } catch (error) {
    console.error('取消点赞错误:', error);
    res.status(500).json({
      success: false,
      message: '服务器错误'
    });
  }
});

router.post('/:id/collect', (req, res) => {
  try {
    const videoId = req.params.id;
    const { userId } = req.body;

    const videoIndex = data.videos.findIndex(v => v.id === videoId);
    if (videoIndex === -1) {
      return res.status(404).json({
        success: false,
        message: '视频不存在'
      });
    }

    const video = data.videos[videoIndex];

    if (video.collectedBy.includes(userId)) {
      return res.status(400).json({
        success: false,
        message: '已经收藏了'
      });
    }

    video.collectedBy.push(userId);
    video.collections++;

    res.json({
      success: true,
      message: '收藏成功',
      data: { collections: video.collections }
    });
  } catch (error) {
    console.error('收藏错误:', error);
    res.status(500).json({
      success: false,
      message: '服务器错误'
    });
  }
});

router.post('/:id/uncollect', (req, res) => {
  try {
    const videoId = req.params.id;
    const { userId } = req.body;

    const videoIndex = data.videos.findIndex(v => v.id === videoId);
    if (videoIndex === -1) {
      return res.status(404).json({
        success: false,
        message: '视频不存在'
      });
    }

    const video = data.videos[videoIndex];

    if (!video.collectedBy.includes(userId)) {
      return res.status(400).json({
        success: false,
        message: '还未收藏'
      });
    }

    video.collectedBy = video.collectedBy.filter(id => id !== userId);
    video.collections--;

    res.json({
      success: true,
      message: '取消收藏成功',
      data: { collections: video.collections }
    });
  } catch (error) {
    console.error('取消收藏错误:', error);
    res.status(500).json({
      success: false,
      message: '服务器错误'
    });
  }
});

router.post('/:id/share', (req, res) => {
  try {
    const videoId = req.params.id;

    const videoIndex = data.videos.findIndex(v => v.id === videoId);
    if (videoIndex === -1) {
      return res.status(404).json({
        success: false,
        message: '视频不存在'
      });
    }

    data.videos[videoIndex].shares++;

    res.json({
      success: true,
      message: '分享成功',
      data: { shares: data.videos[videoIndex].shares }
    });
  } catch (error) {
    console.error('分享错误:', error);
    res.status(500).json({
      success: false,
      message: '服务器错误'
    });
  }
});

router.get('/:id/comments', (req, res) => {
  try {
    const videoId = req.params.id;
    const { page = 1, limit = 20 } = req.query;

    const videoComments = data.comments.filter(c => c.videoId === videoId);
    
    const startIndex = (page - 1) * limit;
    const endIndex = startIndex + parseInt(limit);
    const paginatedComments = videoComments.slice(startIndex, endIndex);

    res.json({
      success: true,
      data: {
        comments: paginatedComments,
        total: videoComments.length,
        page: parseInt(page),
        limit: parseInt(limit),
        totalPages: Math.ceil(videoComments.length / limit)
      }
    });
  } catch (error) {
    console.error('获取评论错误:', error);
    res.status(500).json({
      success: false,
      message: '服务器错误'
    });
  }
});

router.post('/:id/comments', (req, res) => {
  try {
    const videoId = req.params.id;
    const { userId, username, userAvatar, content } = req.body;

    if (!content || content.trim() === '') {
      return res.status(400).json({
        success: false,
        message: '评论内容不能为空'
      });
    }

    const videoIndex = data.videos.findIndex(v => v.id === videoId);
    if (videoIndex === -1) {
      return res.status(404).json({
        success: false,
        message: '视频不存在'
      });
    }

    const newComment = {
      id: data.generateId(),
      videoId,
      userId,
      username,
      userAvatar,
      content: content.trim(),
      likes: 0,
      createdAt: new Date().toISOString()
    };

    data.comments.unshift(newComment);
    data.videos[videoIndex].comments++;

    res.json({
      success: true,
      message: '评论成功',
      data: newComment
    });
  } catch (error) {
    console.error('评论错误:', error);
    res.status(500).json({
      success: false,
      message: '服务器错误'
    });
  }
});

module.exports = router;
