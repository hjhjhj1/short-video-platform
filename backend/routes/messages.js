const express = require('express');
const data = require('../data/mockData');

const router = express.Router();

router.get('/conversations', (req, res) => {
  try {
    const userId = req.user.id;

    const userConversations = data.conversations.filter(
      c => c.user1Id === userId || c.user2Id === userId
    );

    const conversationsWithUserInfo = userConversations.map(conv => {
      const otherUserId = conv.user1Id === userId ? conv.user2Id : conv.user1Id;
      const otherUser = data.users.find(u => u.id === otherUserId);
      
      if (!otherUser) return null;

      const { password, following, followers, ...otherUserInfo } = otherUser;
      
      return {
        ...conv,
        otherUser: otherUserInfo
      };
    }).filter(Boolean);

    conversationsWithUserInfo.sort((a, b) => 
      new Date(b.updatedAt) - new Date(a.updatedAt)
    );

    res.json({
      success: true,
      data: conversationsWithUserInfo
    });
  } catch (error) {
    console.error('获取会话列表错误:', error);
    res.status(500).json({
      success: false,
      message: '服务器错误'
    });
  }
});

router.get('/conversation/:userId', (req, res) => {
  try {
    const currentUserId = req.user.id;
    const otherUserId = req.params.userId;

    let conversation = data.conversations.find(
      c => (c.user1Id === currentUserId && c.user2Id === otherUserId) ||
           (c.user1Id === otherUserId && c.user2Id === currentUserId)
    );

    if (!conversation) {
      conversation = {
        id: data.generateId(),
        user1Id: currentUserId,
        user2Id: otherUserId,
        lastMessage: null,
        unreadCount: 0,
        updatedAt: new Date().toISOString()
      };
      data.conversations.push(conversation);
    }

    const messages = data.messages.filter(
      m => (m.fromUserId === currentUserId && m.toUserId === otherUserId) ||
           (m.fromUserId === otherUserId && m.toUserId === currentUserId)
    ).sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));

    messages.forEach(msg => {
      if (msg.toUserId === currentUserId && !msg.read) {
        msg.read = true;
      }
    });

    if (conversation) {
      conversation.unreadCount = 0;
    }

    const otherUser = data.users.find(u => u.id === otherUserId);
    if (!otherUser) {
      return res.status(404).json({
        success: false,
        message: '用户不存在'
      });
    }

    const { password, following, followers, ...otherUserInfo } = otherUser;

    res.json({
      success: true,
      data: {
        conversation,
        messages,
        otherUser: otherUserInfo
      }
    });
  } catch (error) {
    console.error('获取会话详情错误:', error);
    res.status(500).json({
      success: false,
      message: '服务器错误'
    });
  }
});

router.post('/send', (req, res) => {
  try {
    const fromUserId = req.user.id;
    const { toUserId, content, type = 'text' } = req.body;

    if (!content || content.trim() === '') {
      return res.status(400).json({
        success: false,
        message: '消息内容不能为空'
      });
    }

    const toUser = data.users.find(u => u.id === toUserId);
    if (!toUser) {
      return res.status(404).json({
        success: false,
        message: '接收方不存在'
      });
    }

    const newMessage = {
      id: data.generateId(),
      fromUserId,
      toUserId,
      content: content.trim(),
      type,
      read: false,
      createdAt: new Date().toISOString()
    };

    data.messages.push(newMessage);

    let conversation = data.conversations.find(
      c => (c.user1Id === fromUserId && c.user2Id === toUserId) ||
           (c.user1Id === toUserId && c.user2Id === fromUserId)
    );

    if (!conversation) {
      conversation = {
        id: data.generateId(),
        user1Id: fromUserId,
        user2Id: toUserId,
        lastMessage: newMessage,
        unreadCount: 1,
        updatedAt: newMessage.createdAt
      };
      data.conversations.push(conversation);
    } else {
      conversation.lastMessage = newMessage;
      conversation.updatedAt = newMessage.createdAt;
      conversation.unreadCount++;
    }

    res.json({
      success: true,
      message: '发送成功',
      data: newMessage
    });
  } catch (error) {
    console.error('发送消息错误:', error);
    res.status(500).json({
      success: false,
      message: '服务器错误'
    });
  }
});

router.delete('/:messageId', (req, res) => {
  try {
    const userId = req.user.id;
    const messageId = req.params.messageId;

    const messageIndex = data.messages.findIndex(
      m => m.id === messageId && m.fromUserId === userId
    );

    if (messageIndex === -1) {
      return res.status(404).json({
        success: false,
        message: '消息不存在或无权删除'
      });
    }

    data.messages.splice(messageIndex, 1);

    res.json({
      success: true,
      message: '删除成功'
    });
  } catch (error) {
    console.error('删除消息错误:', error);
    res.status(500).json({
      success: false,
      message: '服务器错误'
    });
  }
});

module.exports = router;
