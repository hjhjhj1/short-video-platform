const express = require('express');
const data = require('../data/mockData');

const router = express.Router();

router.get('/:id', (req, res) => {
  try {
    const userId = req.params.id;
    const user = data.users.find(u => u.id === userId);
    
    if (!user) {
      return res.status(404).json({
        success: false,
        message: '用户不存在'
      });
    }

    const userVideos = data.videos.filter(v => v.userId === userId);
    const likedVideos = data.videos.filter(v => v.likedBy.includes(userId));
    const collectedVideos = data.videos.filter(v => v.collectedBy.includes(userId));

    const userWithoutPassword = { ...user };
    delete userWithoutPassword.password;

    res.json({
      success: true,
      data: {
        ...userWithoutPassword,
        videos: userVideos,
        likedVideos,
        collectedVideos
      }
    });
  } catch (error) {
    console.error('获取用户信息错误:', error);
    res.status(500).json({
      success: false,
      message: '服务器错误'
    });
  }
});

router.put('/profile', (req, res) => {
  try {
    const userId = req.user.id;
    const { nickname, bio, avatar } = req.body;

    const userIndex = data.users.findIndex(u => u.id === userId);
    if (userIndex === -1) {
      return res.status(404).json({
        success: false,
        message: '用户不存在'
      });
    }

    if (nickname) data.users[userIndex].nickname = nickname;
    if (bio !== undefined) data.users[userIndex].bio = bio;
    if (avatar) data.users[userIndex].avatar = avatar;

    const userWithoutPassword = { ...data.users[userIndex] };
    delete userWithoutPassword.password;

    res.json({
      success: true,
      message: '更新成功',
      data: userWithoutPassword
    });
  } catch (error) {
    console.error('更新用户信息错误:', error);
    res.status(500).json({
      success: false,
      message: '服务器错误'
    });
  }
});

router.post('/:id/follow', (req, res) => {
  try {
    const currentUserId = req.user.id;
    const targetUserId = req.params.id;

    if (currentUserId === targetUserId) {
      return res.status(400).json({
        success: false,
        message: '不能关注自己'
      });
    }

    const currentUserIndex = data.users.findIndex(u => u.id === currentUserId);
    const targetUserIndex = data.users.findIndex(u => u.id === targetUserId);

    if (targetUserIndex === -1) {
      return res.status(404).json({
        success: false,
        message: '用户不存在'
      });
    }

    const currentUser = data.users[currentUserIndex];
    const targetUser = data.users[targetUserIndex];

    if (currentUser.following.includes(targetUserId)) {
      return res.status(400).json({
        success: false,
        message: '已经关注了该用户'
      });
    }

    currentUser.following.push(targetUserId);
    currentUser.followingCount++;

    targetUser.followers.push(currentUserId);
    targetUser.followerCount++;

    res.json({
      success: true,
      message: '关注成功'
    });
  } catch (error) {
    console.error('关注用户错误:', error);
    res.status(500).json({
      success: false,
      message: '服务器错误'
    });
  }
});

router.post('/:id/unfollow', (req, res) => {
  try {
    const currentUserId = req.user.id;
    const targetUserId = req.params.id;

    const currentUserIndex = data.users.findIndex(u => u.id === currentUserId);
    const targetUserIndex = data.users.findIndex(u => u.id === targetUserId);

    if (targetUserIndex === -1) {
      return res.status(404).json({
        success: false,
        message: '用户不存在'
      });
    }

    const currentUser = data.users[currentUserIndex];
    const targetUser = data.users[targetUserIndex];

    if (!currentUser.following.includes(targetUserId)) {
      return res.status(400).json({
        success: false,
        message: '还未关注该用户'
      });
    }

    currentUser.following = currentUser.following.filter(id => id !== targetUserId);
    currentUser.followingCount--;

    targetUser.followers = targetUser.followers.filter(id => id !== currentUserId);
    targetUser.followerCount--;

    res.json({
      success: true,
      message: '取消关注成功'
    });
  } catch (error) {
    console.error('取消关注错误:', error);
    res.status(500).json({
      success: false,
      message: '服务器错误'
    });
  }
});

router.get('/:id/followers', (req, res) => {
  try {
    const userId = req.params.id;
    const user = data.users.find(u => u.id === userId);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: '用户不存在'
      });
    }

    const followers = user.followers.map(followerId => {
      const follower = data.users.find(u => u.id === followerId);
      if (follower) {
        const { password, following, followers, ...followerWithoutPassword } = follower;
        return followerWithoutPassword;
      }
      return null;
    }).filter(Boolean);

    res.json({
      success: true,
      data: followers
    });
  } catch (error) {
    console.error('获取粉丝列表错误:', error);
    res.status(500).json({
      success: false,
      message: '服务器错误'
    });
  }
});

router.get('/:id/following', (req, res) => {
  try {
    const userId = req.params.id;
    const user = data.users.find(u => u.id === userId);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: '用户不存在'
      });
    }

    const following = user.following.map(followingId => {
      const followingUser = data.users.find(u => u.id === followingId);
      if (followingUser) {
        const { password, following, followers, ...followingWithoutPassword } = followingUser;
        return followingWithoutPassword;
      }
      return null;
    }).filter(Boolean);

    res.json({
      success: true,
      data: following
    });
  } catch (error) {
    console.error('获取关注列表错误:', error);
    res.status(500).json({
      success: false,
      message: '服务器错误'
    });
  }
});

router.get('/:id/videos', (req, res) => {
  try {
    const userId = req.params.id;
    const { page = 1, limit = 10 } = req.query;

    const userVideos = data.videos.filter(v => v.userId === userId);
    
    const startIndex = (page - 1) * limit;
    const endIndex = startIndex + parseInt(limit);
    const paginatedVideos = userVideos.slice(startIndex, endIndex);

    res.json({
      success: true,
      data: {
        videos: paginatedVideos,
        total: userVideos.length,
        page: parseInt(page),
        limit: parseInt(limit),
        totalPages: Math.ceil(userVideos.length / limit)
      }
    });
  } catch (error) {
    console.error('获取用户视频错误:', error);
    res.status(500).json({
      success: false,
      message: '服务器错误'
    });
  }
});

router.get('/:id/liked', (req, res) => {
  try {
    const userId = req.params.id;
    const { page = 1, limit = 10 } = req.query;

    const likedVideos = data.videos.filter(v => v.likedBy.includes(userId));
    
    const startIndex = (page - 1) * limit;
    const endIndex = startIndex + parseInt(limit);
    const paginatedVideos = likedVideos.slice(startIndex, endIndex);

    res.json({
      success: true,
      data: {
        videos: paginatedVideos,
        total: likedVideos.length,
        page: parseInt(page),
        limit: parseInt(limit),
        totalPages: Math.ceil(likedVideos.length / limit)
      }
    });
  } catch (error) {
    console.error('获取喜欢的视频错误:', error);
    res.status(500).json({
      success: false,
      message: '服务器错误'
    });
  }
});

router.get('/:id/collected', (req, res) => {
  try {
    const userId = req.params.id;
    const { page = 1, limit = 10 } = req.query;

    const collectedVideos = data.videos.filter(v => v.collectedBy.includes(userId));
    
    const startIndex = (page - 1) * limit;
    const endIndex = startIndex + parseInt(limit);
    const paginatedVideos = collectedVideos.slice(startIndex, endIndex);

    res.json({
      success: true,
      data: {
        videos: paginatedVideos,
        total: collectedVideos.length,
        page: parseInt(page),
        limit: parseInt(limit),
        totalPages: Math.ceil(collectedVideos.length / limit)
      }
    });
  } catch (error) {
    console.error('获取收藏的视频错误:', error);
    res.status(500).json({
      success: false,
      message: '服务器错误'
    });
  }
});

module.exports = router;
