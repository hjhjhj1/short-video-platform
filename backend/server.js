const express = require('express');
const cors = require('cors');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

const mockData = require('./data/mockData');
const authMiddleware = require('./middleware/auth');

const authRoutes = require('./routes/auth');
const userRoutes = require('./routes/users');
const videoRoutes = require('./routes/videos');
const messageRoutes = require('./routes/messages');

app.use('/api/auth', authRoutes);
app.use('/api/users', authMiddleware, userRoutes);
app.use('/api/videos', videoRoutes);
app.use('/api/messages', authMiddleware, messageRoutes);

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: '短视频平台后端服务运行正常' });
});

app.listen(PORT, () => {
  console.log(`短视频平台后端服务运行在 http://localhost:${PORT}`);
  console.log(`模拟数据已加载：${mockData.users.length} 个用户，${mockData.videos.length} 条视频`);
});
