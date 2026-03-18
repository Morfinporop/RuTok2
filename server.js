import express from 'express';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'fs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const app = express();
const PORT = process.env.PORT || 8080;

const OWNER_EMAIL = 'energoferon41@gmail.com';

app.use(express.json({ limit: '100mb' }));
app.use(express.static(join(__dirname, 'dist')));

const DATA_DIR = join(__dirname, 'data');
if (!existsSync(DATA_DIR)) mkdirSync(DATA_DIR, { recursive: true });

const DB_FILE = join(DATA_DIR, 'database.json');

function loadDB() {
  try {
    if (existsSync(DB_FILE)) {
      return JSON.parse(readFileSync(DB_FILE, 'utf-8'));
    }
  } catch (e) {
    console.error('DB load error:', e);
  }
  return {
    users: {},
    videos: [],
    comments: {},
    likes: {},
    saves: {},
    follows: {},
    notifications: {},
    sessions: {},
    views: {}
  };
}

function saveDB(db) {
  try {
    writeFileSync(DB_FILE, JSON.stringify(db, null, 2));
  } catch (e) {
    console.error('DB save error:', e);
  }
}

let db = loadDB();

// Helper to get public user data (without password)
function getPublicUser(user) {
  if (!user) return null;
  const { password, ...publicUser } = user;
  return publicUser;
}

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', time: new Date().toISOString() });
});

// Register
app.post('/api/register', (req, res) => {
  const { username, email, password, displayName } = req.body;
  
  if (!username || !email || !password) {
    return res.status(400).json({ success: false, error: 'Заполните все поля' });
  }
  
  // Check if username exists
  if (db.users[username.toLowerCase()]) {
    return res.status(400).json({ success: false, error: 'Пользователь уже существует' });
  }
  
  // Check if email exists
  const emailExists = Object.values(db.users).some(u => u.email.toLowerCase() === email.toLowerCase());
  if (emailExists) {
    return res.status(400).json({ success: false, error: 'Email уже используется' });
  }
  
  const isOwner = email.toLowerCase() === OWNER_EMAIL.toLowerCase();
  const usernameKey = username.toLowerCase();
  
  db.users[usernameKey] = {
    id: 'user_' + Date.now(),
    username: usernameKey,
    email: email.toLowerCase(),
    password,
    displayName: displayName || username,
    avatar: null,
    banner: null,
    bio: '',
    verified: isOwner,
    isOwner: isOwner,
    followers: 0,
    following: 0,
    likes: 0,
    genres: [],
    createdAt: Date.now(),
    settings: {
      privateAccount: false,
      allowComments: 'everyone',
      allowDuet: true,
      allowStitch: true,
      allowDownload: true,
      allowMessages: 'everyone'
    }
  };
  
  const sessionId = 'sess_' + Date.now() + '_' + Math.random().toString(36).substring(2);
  db.sessions[sessionId] = usernameKey;
  
  saveDB(db);
  res.json({ success: true, sessionId, user: getPublicUser(db.users[usernameKey]) });
});

// Login - can use username OR email
app.post('/api/login', (req, res) => {
  let { username, password } = req.body;
  
  if (!username || !password) {
    return res.status(400).json({ success: false, error: 'Заполните все поля' });
  }
  
  // Check if login is email
  let user = null;
  const loginLower = username.toLowerCase();
  
  // Try to find by username
  if (db.users[loginLower]) {
    user = db.users[loginLower];
  } else {
    // Try to find by email
    user = Object.values(db.users).find(u => u.email.toLowerCase() === loginLower);
  }
  
  if (!user) {
    return res.status(401).json({ success: false, error: 'Пользователь не найден' });
  }
  
  if (user.password !== password) {
    return res.status(401).json({ success: false, error: 'Неверный пароль' });
  }
  
  const sessionId = 'sess_' + Date.now() + '_' + Math.random().toString(36).substring(2);
  db.sessions[sessionId] = user.username;
  saveDB(db);
  
  res.json({ success: true, sessionId, user: getPublicUser(user) });
});

// Logout
app.post('/api/logout', (req, res) => {
  const { sessionId } = req.body;
  if (sessionId && db.sessions[sessionId]) {
    delete db.sessions[sessionId];
    saveDB(db);
  }
  res.json({ success: true });
});

// Get session
app.get('/api/session/:sessionId', (req, res) => {
  const username = db.sessions[req.params.sessionId];
  if (!username || !db.users[username]) {
    return res.json({ success: false, user: null });
  }
  res.json({ success: true, user: getPublicUser(db.users[username]) });
});

// Get user
app.get('/api/user/:username', (req, res) => {
  const user = db.users[req.params.username.toLowerCase()];
  if (!user) {
    return res.status(404).json({ error: 'Пользователь не найден' });
  }
  res.json({ user: getPublicUser(user) });
});

// Update user
app.put('/api/user/:username', (req, res) => {
  const { sessionId, ...updates } = req.body;
  const username = db.sessions[sessionId];
  
  if (!username || username !== req.params.username.toLowerCase()) {
    return res.status(403).json({ success: false, error: 'Forbidden' });
  }
  
  const user = db.users[username];
  if (!user) {
    return res.status(404).json({ success: false, error: 'Пользователь не найден' });
  }
  
  if (updates.displayName) user.displayName = updates.displayName;
  if (updates.bio !== undefined) user.bio = updates.bio;
  if (updates.avatar) user.avatar = updates.avatar;
  if (updates.banner) user.banner = updates.banner;
  if (updates.settings) user.settings = { ...user.settings, ...updates.settings };
  if (updates.genres) user.genres = updates.genres;
  
  saveDB(db);
  res.json({ success: true, user: getPublicUser(user) });
});

// Get user videos
app.get('/api/user/:username/videos', (req, res) => {
  const videos = db.videos.filter(v => v.author === req.params.username.toLowerCase());
  res.json({ videos: videos.reverse() });
});

// Get user likes
app.get('/api/user/likes', (req, res) => {
  const { sessionId } = req.query;
  const username = db.sessions[sessionId];
  if (!username) return res.json({ likes: [] });
  
  const likes = Object.keys(db.likes).filter(key => {
    const parts = key.split(':');
    return parts[1] === username && db.likes[key];
  }).map(key => key.split(':')[0]);
  
  res.json({ likes });
});

// Get user saves
app.get('/api/user/saves', (req, res) => {
  const { sessionId } = req.query;
  const username = db.sessions[sessionId];
  if (!username) return res.json({ saves: [] });
  
  const saves = Object.keys(db.saves).filter(key => {
    const parts = key.split(':');
    return parts[1] === username && db.saves[key];
  }).map(key => key.split(':')[0]);
  
  res.json({ saves });
});

// Get videos
app.get('/api/videos', (req, res) => {
  let videos = [...db.videos];
  
  const { following, sessionId, search, genres } = req.query;
  
  if (following === 'true' && sessionId) {
    const username = db.sessions[sessionId];
    if (username) {
      const followingList = Object.keys(db.follows).filter(key => {
        const parts = key.split(':');
        return parts[0] === username && db.follows[key];
      }).map(key => key.split(':')[1]);
      
      videos = videos.filter(v => followingList.includes(v.author));
    }
  }
  
  if (search) {
    const q = search.toLowerCase();
    videos = videos.filter(v => 
      v.description.toLowerCase().includes(q) ||
      v.tags.some(t => t.toLowerCase().includes(q)) ||
      v.author.toLowerCase().includes(q) ||
      v.authorName.toLowerCase().includes(q)
    );
  }
  
  if (genres) {
    const genreList = genres.split(',');
    videos = videos.filter(v => genreList.includes(v.genre));
  }
  
  videos.sort((a, b) => b.createdAt - a.createdAt);
  
  res.json({ videos: videos.slice(0, 50) });
});

// Create video
app.post('/api/videos', (req, res) => {
  const { sessionId, video, description, tags, genre, music } = req.body;
  const username = db.sessions[sessionId];
  
  if (!username) {
    return res.status(401).json({ success: false, error: 'Unauthorized' });
  }
  
  const user = db.users[username];
  const videoId = 'vid_' + Date.now();
  
  const newVideo = {
    id: videoId,
    author: username,
    authorName: user.displayName,
    authorAvatar: user.avatar,
    video,
    description: description || '',
    tags: tags || [],
    genre: genre || 'other',
    music: music || 'Оригинальный звук',
    views: 0,
    likes: 0,
    comments: 0,
    shares: 0,
    saves: 0,
    createdAt: Date.now()
  };
  
  db.videos.push(newVideo);
  db.views[videoId] = [];
  saveDB(db);
  
  res.json({ success: true, video: newVideo });
});

// Delete video
app.delete('/api/videos/:id', (req, res) => {
  const { sessionId } = req.body;
  const username = db.sessions[sessionId];
  const user = db.users[username];
  
  if (!username) {
    return res.status(401).json({ success: false, error: 'Unauthorized' });
  }
  
  const videoIndex = db.videos.findIndex(v => v.id === req.params.id);
  if (videoIndex === -1) {
    return res.status(404).json({ success: false, error: 'Video not found' });
  }
  
  const video = db.videos[videoIndex];
  
  // Allow delete if owner of video or app owner
  if (video.author !== username && !user?.isOwner) {
    return res.status(403).json({ success: false, error: 'Forbidden' });
  }
  
  db.videos.splice(videoIndex, 1);
  delete db.views[req.params.id];
  delete db.comments[req.params.id];
  saveDB(db);
  
  res.json({ success: true });
});

// View video (unique per session)
app.post('/api/videos/:id/view', (req, res) => {
  const { sessionId } = req.body;
  const videoId = req.params.id;
  const video = db.videos.find(v => v.id === videoId);
  
  if (!video) {
    return res.status(404).json({ error: 'Video not found' });
  }
  
  // Initialize views array if not exists
  if (!db.views[videoId]) {
    db.views[videoId] = [];
  }
  
  // Check if this session already viewed
  const viewKey = sessionId || req.ip || 'anonymous_' + Date.now();
  if (!db.views[videoId].includes(viewKey)) {
    db.views[videoId].push(viewKey);
    video.views = db.views[videoId].length;
    saveDB(db);
  }
  
  res.json({ success: true, views: video.views });
});

// Like video
app.post('/api/videos/:id/like', (req, res) => {
  const { sessionId } = req.body;
  const username = db.sessions[sessionId];
  
  if (!username) {
    return res.status(401).json({ success: false, error: 'Unauthorized' });
  }
  
  const video = db.videos.find(v => v.id === req.params.id);
  if (!video) {
    return res.status(404).json({ success: false, error: 'Video not found' });
  }
  
  const likeKey = `${req.params.id}:${username}`;
  const isLiked = db.likes[likeKey];
  
  if (isLiked) {
    delete db.likes[likeKey];
    video.likes = Math.max(0, video.likes - 1);
  } else {
    db.likes[likeKey] = true;
    video.likes++;
    
    // Add notification
    if (video.author !== username) {
      if (!db.notifications[video.author]) db.notifications[video.author] = [];
      db.notifications[video.author].unshift({
        id: 'notif_' + Date.now(),
        type: 'like',
        from: username,
        fromName: db.users[username].displayName,
        videoId: video.id,
        createdAt: Date.now(),
        read: false
      });
    }
  }
  
  // Update author's total likes
  const author = db.users[video.author];
  if (author) {
    author.likes = db.videos
      .filter(v => v.author === video.author)
      .reduce((sum, v) => sum + v.likes, 0);
  }
  
  saveDB(db);
  res.json({ success: true, liked: !isLiked, likes: video.likes });
});

// Save video
app.post('/api/videos/:id/save', (req, res) => {
  const { sessionId } = req.body;
  const username = db.sessions[sessionId];
  
  if (!username) {
    return res.status(401).json({ success: false, error: 'Unauthorized' });
  }
  
  const video = db.videos.find(v => v.id === req.params.id);
  if (!video) {
    return res.status(404).json({ success: false, error: 'Video not found' });
  }
  
  const saveKey = `${req.params.id}:${username}`;
  const isSaved = db.saves[saveKey];
  
  if (isSaved) {
    delete db.saves[saveKey];
    video.saves = Math.max(0, video.saves - 1);
  } else {
    db.saves[saveKey] = true;
    video.saves++;
  }
  
  saveDB(db);
  res.json({ success: true, saved: !isSaved, saves: video.saves });
});

// Get comments
app.get('/api/videos/:id/comments', (req, res) => {
  const comments = db.comments[req.params.id] || [];
  res.json({ comments: comments.reverse() });
});

// Add comment
app.post('/api/videos/:id/comments', (req, res) => {
  const { sessionId, text } = req.body;
  const username = db.sessions[sessionId];
  
  if (!username) {
    return res.status(401).json({ success: false, error: 'Unauthorized' });
  }
  
  const video = db.videos.find(v => v.id === req.params.id);
  if (!video) {
    return res.status(404).json({ success: false, error: 'Video not found' });
  }
  
  const user = db.users[username];
  
  if (!db.comments[req.params.id]) {
    db.comments[req.params.id] = [];
  }
  
  const comment = {
    id: 'comment_' + Date.now(),
    author: username,
    authorName: user.displayName,
    authorAvatar: user.avatar,
    text,
    likes: 0,
    createdAt: Date.now()
  };
  
  db.comments[req.params.id].push(comment);
  video.comments++;
  
  // Add notification
  if (video.author !== username) {
    if (!db.notifications[video.author]) db.notifications[video.author] = [];
    db.notifications[video.author].unshift({
      id: 'notif_' + Date.now(),
      type: 'comment',
      from: username,
      fromName: user.displayName,
      videoId: video.id,
      text: text.substring(0, 50),
      createdAt: Date.now(),
      read: false
    });
  }
  
  saveDB(db);
  res.json({ success: true, comment });
});

// Follow/unfollow
app.post('/api/follow/:username', (req, res) => {
  const { sessionId } = req.body;
  const currentUser = db.sessions[sessionId];
  
  if (!currentUser) {
    return res.status(401).json({ success: false, error: 'Unauthorized' });
  }
  
  const targetUsername = req.params.username.toLowerCase();
  
  if (currentUser === targetUsername) {
    return res.status(400).json({ success: false, error: 'Cannot follow yourself' });
  }
  
  const targetUser = db.users[targetUsername];
  if (!targetUser) {
    return res.status(404).json({ success: false, error: 'User not found' });
  }
  
  const followKey = `${currentUser}:${targetUsername}`;
  const isFollowing = db.follows[followKey];
  
  if (isFollowing) {
    delete db.follows[followKey];
    targetUser.followers = Math.max(0, targetUser.followers - 1);
    db.users[currentUser].following = Math.max(0, db.users[currentUser].following - 1);
  } else {
    db.follows[followKey] = true;
    targetUser.followers++;
    db.users[currentUser].following++;
    
    // Add notification
    if (!db.notifications[targetUsername]) db.notifications[targetUsername] = [];
    db.notifications[targetUsername].unshift({
      id: 'notif_' + Date.now(),
      type: 'follow',
      from: currentUser,
      fromName: db.users[currentUser].displayName,
      createdAt: Date.now(),
      read: false
    });
  }
  
  saveDB(db);
  res.json({ success: true, following: !isFollowing });
});

// Check if following
app.get('/api/following/:username', (req, res) => {
  const { sessionId } = req.query;
  const currentUser = db.sessions[sessionId];
  
  if (!currentUser) {
    return res.json({ following: false });
  }
  
  const followKey = `${currentUser}:${req.params.username.toLowerCase()}`;
  res.json({ following: !!db.follows[followKey] });
});

// Get notifications
app.get('/api/notifications', (req, res) => {
  const { sessionId } = req.query;
  const username = db.sessions[sessionId];
  
  if (!username) {
    return res.json({ notifications: [] });
  }
  
  const notifications = db.notifications[username] || [];
  res.json({ notifications: notifications.slice(0, 50) });
});

// Mark notifications as read
app.post('/api/notifications/read', (req, res) => {
  const { sessionId } = req.body;
  const username = db.sessions[sessionId];
  
  if (!username) {
    return res.status(401).json({ success: false });
  }
  
  if (db.notifications[username]) {
    db.notifications[username].forEach(n => n.read = true);
    saveDB(db);
  }
  
  res.json({ success: true });
});

// Trending tags
app.get('/api/trending', (req, res) => {
  const tagCounts = {};
  db.videos.forEach(v => {
    v.tags.forEach(tag => {
      tagCounts[tag] = (tagCounts[tag] || 0) + 1;
    });
  });
  
  const trending = Object.entries(tagCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 20)
    .map(([tag, count]) => ({ tag, count }));
  
  res.json({ trending });
});

// SPA fallback
app.get('*', (req, res) => {
  res.sendFile(join(__dirname, 'dist', 'index.html'));
});

const server = app.listen(PORT, '0.0.0.0', () => {
  console.log(`RuTok server running on port ${PORT}`);
});

process.on('SIGTERM', () => {
  console.log('SIGTERM received, shutting down...');
  saveDB(db);
  server.close(() => process.exit(0));
});

process.on('SIGINT', () => {
  console.log('SIGINT received, shutting down...');
  saveDB(db);
  server.close(() => process.exit(0));
});
