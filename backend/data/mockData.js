const { v4: uuidv4 } = require('uuid');

const generateId = () => uuidv4();

const users = [
  {
    id: generateId(),
    username: 'user1',
    password: 'password123',
    nickname: '小明同学',
    avatar: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=可爱%20年轻%20亚洲%20男孩%20头像%20卡通风格&image_size=square',
    bio: '热爱生活，记录美好瞬间 ✨',
    following: [],
    followers: [],
    likes: 1256,
    followingCount: 45,
    followerCount: 128
  },
  {
    id: generateId(),
    username: 'user2',
    password: 'password123',
    nickname: '旅行达人Lisa',
    avatar: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=年轻%20亚洲%20女性%20旅行者%20头像%20微笑&image_size=square',
    bio: '用镜头记录世界的美好 🌍 走遍100+城市',
    following: [],
    followers: [],
    likes: 8934,
    followingCount: 120,
    followerCount: 2560
  },
  {
    id: generateId(),
    username: 'user3',
    password: 'password123',
    nickname: '美食探店阿杰',
    avatar: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=亚洲%20男性%20厨师%20头像%20微笑&image_size=square',
    bio: '吃遍天下美食，分享美味瞬间 🍜',
    following: [],
    followers: [],
    likes: 15678,
    followingCount: 89,
    followerCount: 5890
  },
  {
    id: generateId(),
    username: 'user4',
    password: 'password123',
    nickname: '健身教练王哥',
    avatar: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=强壮%20亚洲%20男性%20健身%20头像&image_size=square',
    bio: '健身改变人生，一起来运动吧 💪',
    following: [],
    followers: [],
    likes: 23456,
    followingCount: 67,
    followerCount: 8900
  },
  {
    id: generateId(),
    username: 'user5',
    password: 'password123',
    nickname: '宠物萌宠小雪',
    avatar: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=年轻%20亚洲%20女性%20抱着%20猫咪%20头像&image_size=square',
    bio: '家里有三只喵星人，分享萌宠日常 🐱',
    following: [],
    followers: [],
    likes: 45678,
    followingCount: 234,
    followerCount: 15600
  }
];

const videoTopics = [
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

const videos = videoTopics.map((topic, index) => ({
  id: generateId(),
  title: topic.title,
  description: topic.description,
  category: topic.category,
  videoUrl: `https://sample-videos.com/video123/mp4/720/big_buck_bunny_720p_1mb.mp4`,
  coverUrl: `https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=${encodeURIComponent(topic.title)}%20短视频%20封面&image_size=portrait_9_16`,
  userId: users[index % users.length].id,
  username: users[index % users.length].nickname,
  userAvatar: users[index % users.length].avatar,
  likes: Math.floor(Math.random() * 50000) + 100,
  comments: Math.floor(Math.random() * 2000) + 10,
  shares: Math.floor(Math.random() * 500) + 5,
  collections: Math.floor(Math.random() * 1000) + 20,
  duration: Math.floor(Math.random() * 30) + 10,
  createdAt: new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000).toISOString(),
  likedBy: [],
  collectedBy: []
}));

const comments = [];
videos.forEach((video, videoIndex) => {
  const commentCount = Math.floor(Math.random() * 5) + 2;
  for (let i = 0; i < commentCount; i++) {
    const commentTexts = [
      '太美了！',
      '学习了，收藏了',
      '哈哈哈哈太可爱了',
      '这个我也想去',
      '请问bgm是什么呀？',
      '拍得真好',
      '羡慕了羡慕了',
      '同款同款！',
      '请问这个是在哪里拍的？',
      '太治愈了吧'
    ];
    comments.push({
      id: generateId(),
      videoId: video.id,
      userId: users[(videoIndex + i + 1) % users.length].id,
      username: users[(videoIndex + i + 1) % users.length].nickname,
      userAvatar: users[(videoIndex + i + 1) % users.length].avatar,
      content: commentTexts[Math.floor(Math.random() * commentTexts.length)],
      likes: Math.floor(Math.random() * 100),
      createdAt: new Date(Date.now() - Math.random() * 7 * 24 * 60 * 60 * 1000).toISOString()
    });
  }
});

const messages = [
  {
    id: generateId(),
    fromUserId: users[0].id,
    toUserId: users[1].id,
    content: '你的旅行视频太美了，请问是在哪里拍的呀？',
    type: 'text',
    read: true,
    createdAt: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString()
  },
  {
    id: generateId(),
    fromUserId: users[1].id,
    toUserId: users[0].id,
    content: '谢谢！是在云南大理拍的，那里真的很美～',
    type: 'text',
    read: true,
    createdAt: new Date(Date.now() - 23 * 60 * 60 * 1000).toISOString()
  }
];

const conversations = [
  {
    id: generateId(),
    user1Id: users[0].id,
    user2Id: users[1].id,
    lastMessage: messages[1],
    unreadCount: 0,
    updatedAt: messages[1].createdAt
  }
];

module.exports = {
  users,
  videos,
  comments,
  messages,
  conversations,
  generateId
};
