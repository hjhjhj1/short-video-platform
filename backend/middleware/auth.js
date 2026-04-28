const jwt = require('jsonwebtoken');

const JWT_SECRET = 'short-video-platform-jwt-secret-key-2024';

const authMiddleware = (req, res, next) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];
    
    if (!token) {
      return res.status(401).json({
        success: false,
        message: '未登录，请先登录'
      });
    }

    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded;
    next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: 'token无效或已过期'
    });
  }
};

const generateToken = (user) => {
  return jwt.sign(
    {
      id: user.id,
      username: user.username,
      nickname: user.nickname
    },
    JWT_SECRET,
    { expiresIn: '7d' }
  );
};

module.exports = authMiddleware;
module.exports.generateToken = generateToken;
