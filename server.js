const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = process.env.PORT || 3000;
const PUBLIC = path.join(__dirname, 'public');
const DEFAULT_ROUND_MS = 120000;
const DURATIONS = [60, 90, 120, 180];
const NEXT_ROUND_MS = 3500;
const COLORS = ['#e86b6b','#e7a94b','#e7d15a','#68c98a','#5bb8e8','#8b7bf0','#e57bb8','#e9edf5','#2b3446'];

const WORDS = [
  ['猫','动物'],['长颈鹿','动物'],['企鹅','动物'],['蜗牛','动物'],['章鱼','动物'],['大象','动物'],
  ['熊猫','动物'],['袋鼠','动物'],['螃蟹','动物'],['猫头鹰','动物'],['海豚','动物'],['蝴蝶','动物'],
  ['西瓜','食物'],['火锅','食物'],['冰淇淋','食物'],['煎饼果子','食物'],['寿司','食物'],['棉花糖','食物'],
  ['烤鸭','食物'],['拉面','食物'],['小笼包','食物'],['奶茶','食物'],['月饼','食物'],['爆米花','食物'],
  ['雨伞','日常'],['洗衣机','日常'],['闹钟','日常'],['牙刷','日常'],['电梯','日常'],['台灯','日常'],
  ['眼镜','日常'],['行李箱','日常'],['吹风机','日常'],['扫地机器人','日常'],['钥匙','日常'],['插座','日常'],
  ['自行车','交通'],['红绿灯','交通'],['潜水艇','交通'],['热气球','交通'],['高铁','交通'],['直升机','交通'],
  ['长城','地标'],['灯塔','地标'],['摩天轮','地标'],['金字塔','地标'],['埃菲尔铁塔','地标'],['天坛','地标'],
  ['太阳','自然'],['彩虹','自然'],['火山','自然'],['雪人','自然'],['月亮','自然'],['瀑布','自然'],
  ['极光','自然'],['沙漠','自然'],['龙卷风','自然'],['云朵','自然'],
  ['篮球','运动'],['滑雪','运动'],['风筝','运动'],['羽毛球','运动'],['冲浪','运动'],['射箭','运动'],
  ['吉他','音乐'],['钢琴','音乐'],['架子鼓','音乐'],['小提琴','音乐'],['麦克风','音乐'],['耳机','音乐'],
  ['望远镜','物品'],['照相机','物品'],['书','物品'],['信封','物品'],['沙漏','物品'],['灯泡','物品'],
  ['外星人','脑洞'],['时间机器','脑洞'],['会飞的猪','脑洞'],['隐形衣','脑洞'],['机器人','脑洞'],
  ['飞碟','脑洞'],['魔法扫帚','脑洞'],['会说话的树','脑洞'],['海底城市','脑洞'],['月球基地','脑洞'],
  ['医生','职业'],['消防员','职业'],['厨师','职业'],['宇航员','职业'],['魔术师','职业'],['快递员','职业'],
  ['打喷嚏','动作'],['跳绳','动作'],['打哈欠','动作'],['拍照','动作'],['洗头','动作'],['跳舞','动作'],
  ['显眼包','热梗'],['特种兵旅游','热梗'],['多巴胺穿搭','热梗'],['脆皮大学生','热梗'],['摆烂','热梗'],
  ['躺平','热梗'],['内卷','热梗'],['摸鱼','热梗'],['尊嘟假嘟','热梗'],['栓Q','热梗'],
  ['芭比Q了','热梗'],['破防','热梗'],['社恐','热梗'],['社牛','热梗'],['情绪稳定','热梗'],
  ['搭子','热梗'],['电子榨菜','热梗'],['氛围感','热梗'],['沉浸式','热梗'],['爆改','热梗'],
  ['听劝','热梗'],['拿捏','热梗'],['上头','热梗'],['真香','热梗'],['打工人','热梗'],
  ['干饭人','热梗'],['种草','热梗'],['拔草','热梗'],['遥遥领先','热梗'],['城会玩','热梗']
];
const CATEGORIES = ['全部', ...new Set(WORDS.map(w => w[1]))];
const RIDDLES = [
  { q: '身穿绿衣裳，肚里水汪汪，生的子儿多，个个黑脸膛', a: '西瓜', hint: '夏天常见水果' },
  { q: '有面没有口，有脚没有手，虽有四只脚，自己不会走', a: '桌子', hint: '家里都有' },
  { q: '一块小玻璃，能装全世界，手指轻轻点，消息立刻来', a: '手机', hint: '随身物品' },
  { q: '白天看不见，夜里挂天上，有时圆又亮，有时弯又瘦', a: '月亮', hint: '天上' },
  { q: '头戴红帽子，身披五彩衣，从来不唱戏，喜欢吊嗓子', a: '公鸡', hint: '动物' },
  { q: '麻屋子，红帐子，里面住个白胖子', a: '花生', hint: '零食' },
  { q: '弯弯一座彩色桥，高高挂在半山腰', a: '彩虹', hint: '雨后常见' },
  { q: '有头没有颈，身上冷冰冰，有翅不能飞，无脚也能行', a: '鱼', hint: '动物' },
  { q: '身穿黄衣裳，弯弯像月亮，兄弟排一起，个个甜又香', a: '香蕉', hint: '水果' },
  { q: '一个黑孩，从不开口，要是开口，掉出舌头', a: '瓜子', hint: '零食' },
  { q: '头戴两把剪刀，横着走路真霸道', a: '螃蟹', hint: '动物' },
  { q: '会飞不是鸟，两翅没羽毛，白天休息晚活动，捕捉蚊子本领高', a: '蝙蝠', hint: '动物' },
  { q: '白白一片似雪花，落下水里不见它', a: '白糖', hint: '厨房里的' },
  { q: '不怕细菌小，有它能看到，化验需要它，科研不可少', a: '显微镜', hint: '实验器材' }
];

const rooms = new Map();
const clients = new Map(); // id -> {res, room, name}

function send(res, event, data) {
  try { res.write(`event:${event}\ndata:${JSON.stringify(data)}\n\n`); } catch (e) {}
}
function broadcast(room, event, data, exceptId) {
  for (const p of room.players.values()) {
    const c = clients.get(p.id);
    if (c && c.res && p.id !== exceptId) send(c.res, event, data);
  }
}
function roomState(room) {
  return {
    code: room.code,
    phase: room.phase,
    round: room.round,
    drawerId: room.drawerId,
    wordLength: room.word ? room.word.length : 0,
    hint: room.hint,
    category: room.category,
    duration: Math.round(room.durationMs / 1000),
    deadline: room.deadline,
    players: [...room.players.values()].map(p => ({ id: p.id, name: p.name, color: p.color, score: p.score, streak: p.streak || 0, host: !!p.host }))
  };
}
function pushState(room) { broadcast(room, 'state', roomState(room)); }
function newCode() {
  const chars = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';
  let s;
  do { s = Array.from({ length: 4 }, () => chars[Math.random() * chars.length | 0]).join(''); }
  while (rooms.has(s));
  return s;
}
function newId() { return Math.random().toString(36).slice(2, 10); }
function cleanName(s) { return String(s || '').trim().slice(0, 14) || '匿名玩家'; }
function norm(s) { return String(s || '').replace(/[\s，。！？、,.!?]/g, '').toLowerCase(); }

function endRound(room, reason, winnerId) {
  if (room.phase !== 'draw') return;
  clearTimeout(room.timer);
  room.phase = 'roundEnd';
  const winner = winnerId ? room.players.get(winnerId)?.name : null;
  broadcast(room, 'roundEnd', { word: room.word, reason, winner });
  for (const p of room.players.values()) {
    if (p.id !== winnerId) p.streak = 0;
  }
  pushState(room);
  room.timer = setTimeout(() => nextRound(room), NEXT_ROUND_MS);
}
function nextRound(room) {
  const active = [...room.players.values()].filter(p => clients.has(p.id));
  if (active.length < 2) {
    room.phase = 'lobby';
    room.drawerId = null; room.word = null; room.strokes = [];
    pushState(room);
    return;
  }
  room.round++;
  room.phase = 'draw';
  const drawer = active[(room.round - 1) % active.length];
  room.drawerId = drawer.id;
  const pool = room.category === '全部' ? WORDS : WORDS.filter(x => x[1] === room.category);
  const [w, hint] = (pool.length ? pool : WORDS)[Math.random() * (pool.length || WORDS.length) | 0];
  room.word = w; room.hint = hint;
  room.strokes = [];
  room.hintsUsed = 0;
  room.deadline = Date.now() + room.durationMs;
  broadcast(room, 'canvas', { strokes: [] });
  pushState(room);
  const dc = clients.get(drawer.id);
  if (dc) send(dc.res, 'private', { word: w, hint });
  clearTimeout(room.timer);
  room.timer = setTimeout(() => endRound(room, 'timeout'), room.durationMs);
}
function startGame(room, requesterId) {
  if (room.players.get(requesterId)?.host !== true) return;
  if (room.players.size < 2) return;
  clearTimeout(room.timer);
  room.round = 0;
  nextRound(room);
}
function leaveRoom(id) {
  const c = clients.get(id);
  if (!c) return;
  clients.delete(id);
  const room = rooms.get(c.room);
  if (!room) return;
  room.players.delete(id);
  if (room.players.size === 0) {
    clearTimeout(room.timer);
    rooms.delete(c.room);
    return;
  }
  if (room.drawerId === id && room.phase === 'draw') endRound(room, 'drawerLeft');
  else if (room.phase === 'draw' && room.players.size < 2) endRound(room, 'tooFew');
  const nextHost = room.players.values().next().value;
  if (nextHost) nextHost.host = true;
  pushState(room);
}

function handleAction(room, player, msg) {
  const { type, payload = {} } = msg;
  if (type === 'start') return startGame(room, player.id);
  if (type === 'category') {
    if (!player.host || room.phase !== 'lobby') return;
    const cat = String(payload.category || '');
    if (CATEGORIES.includes(cat)) { room.category = cat; pushState(room); }
    return;
  }
  if (type === 'duration') {
    if (!player.host || room.phase !== 'lobby') return;
    const sec = Number(payload.seconds);
    if (DURATIONS.includes(sec)) { room.durationMs = sec * 1000; pushState(room); }
    return;
  }
  if (type === 'skip') {
    if (room.phase !== 'draw' || room.drawerId !== player.id) return;
    endRound(room, 'skipped');
    return;
  }
  if (type === 'clear') {
    if (room.phase !== 'draw' || room.drawerId !== player.id) return;
    room.strokes = [];
    broadcast(room, 'canvas', { strokes: [] });
    return;
  }
  if (type === 'undo') {
    if (room.phase !== 'draw' || room.drawerId !== player.id) return;
    room.strokes.pop();
    broadcast(room, 'canvas', { strokes: room.strokes });
    return;
  }
  if (type === 'hint') {
    if (room.phase !== 'draw' || room.drawerId !== player.id || !room.word) return;
    const maxN = Math.max(1, room.word.length - 1);
    if (Math.min(maxN, room.hintsUsed || 0) >= maxN) return;
    room.hintsUsed = (room.hintsUsed || 0) + 1;
    const n = Math.min(maxN, room.hintsUsed);
    broadcast(room, 'hint', { text: '提示：前 ' + n + ' 个字是「' + room.word.slice(0, n) + '」', count: room.hintsUsed });
    return;
  }
  if (type === 'stroke') {
    if (room.phase !== 'draw' || room.drawerId !== player.id) return;
    const s = payload;
    if (!s || typeof s.x0 !== 'number' || typeof s.y0 !== 'number') return;
    const stroke = {
      x0: Math.max(0, Math.min(1, s.x0)), y0: Math.max(0, Math.min(1, s.y0)),
      x1: Math.max(0, Math.min(1, s.x1)), y1: Math.max(0, Math.min(1, s.y1)),
      c: String(s.c || '#e9edf5').slice(0, 20), w: Math.max(1, Math.min(20, Number(s.w) || 4))
    };
    if (room.strokes.length < 2500) room.strokes.push(stroke);
    broadcast(room, 'stroke', stroke, player.id);
    return;
  }
  if (type === 'guess') {
    const text = String(payload.text || '').trim().slice(0, 60);
    if (!text) return;
    if (room.phase !== 'draw') {
      broadcast(room, 'chat', { name: player.name, color: player.color, text });
      return;
    }
    if (player.id === room.drawerId) {
      broadcast(room, 'chat', { name: player.name, color: player.color, text, drawer: true });
      return;
    }
    if (room.word && norm(text) === norm(room.word)) {
      const left = Math.max(0, Math.round((room.deadline - Date.now()) / 1000));
      player.score += 10 + Math.floor(left / 10);
      player.streak = (player.streak || 0) + 1;
      const drawer = room.players.get(room.drawerId);
      if (drawer) drawer.score += 5;
      broadcast(room, 'chat', { name: player.name, color: player.color, text, correct: true });
      endRound(room, 'correct', player.id);
    } else {
      broadcast(room, 'chat', { name: player.name, color: player.color, text });
    }
  }
}

function json(res, status, obj) {
  const body = JSON.stringify(obj);
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8' });
  res.end(body);
}
function readBody(req) {
  return new Promise(resolve => {
    let s = '';
    req.on('data', c => { s += c; if (s.length > 20000) req.destroy(); });
    req.on('end', () => { try { resolve(JSON.parse(s)); } catch (e) { resolve({}); } });
  });
}

const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8', '.svg': 'image/svg+xml' };

const server = http.createServer(async (req, res) => {
  const u = new URL(req.url, 'http://localhost');
  // 双人默契考验由 duo.js 单独处理，避免与画猜路由冲突
  if (u.pathname === '/duo' || u.pathname === '/duo.html' || u.pathname.startsWith('/api/duo/')) return;
  if (u.pathname === '/api/create' && req.method === 'POST') {
    const b = await readBody(req);
    let code = String(b.code || '').trim().toUpperCase();
    if (code) {
      if (!/^[A-Z0-9]{4}$/.test(code)) return json(res, 400, { error: '房间号需为 4 位字母或数字' });
      if (rooms.has(code)) return json(res, 400, { error: '这个房间号已被占用，换一个吧' });
    } else {
      code = newCode();
    }
    const id = newId();
    const name = cleanName(b.name);
    const room = {
      code, phase: 'lobby', round: 0, drawerId: null, word: null, hint: '', category: '全部',
      durationMs: DEFAULT_ROUND_MS,
      deadline: 0, timer: null, strokes: [],
      players: new Map([[id, { id, name, color: COLORS[0], score: 0, host: true }]])
    };
    rooms.set(code, room);
    return json(res, 200, { room: code, id, name });
  }
  if (u.pathname === '/api/join' && req.method === 'POST') {
    const b = await readBody(req);
    const code = String(b.room || '').trim().toUpperCase();
    const room = rooms.get(code);
    if (!room) return json(res, 404, { error: '房间不存在，检查房间码' });
    if (room.players.size >= 8) return json(res, 400, { error: '房间已满（最多 8 人）' });
    const id = newId();
    const idx = room.players.size;
    room.players.set(id, { id, name: cleanName(b.name), color: COLORS[idx % COLORS.length], score: 0, host: false });
    pushState(room);
    return json(res, 200, { room: code, id, name: cleanName(b.name) });
  }
  if (u.pathname === '/api/action' && req.method === 'POST') {
    const b = await readBody(req);
    const room = rooms.get(String(b.room || '').toUpperCase());
    const player = room && room.players.get(b.id);
    if (!room || !player) return json(res, 400, { error: '连接已失效，请重新加入' });
    handleAction(room, player, b);
    return json(res, 200, { ok: true });
  }
  if (u.pathname === '/events' && req.method === 'GET') {
    const code = String(u.searchParams.get('room') || '').toUpperCase();
    const id = u.searchParams.get('id') || '';
    const room = rooms.get(code);
    if (!room || !room.players.has(id)) return json(res, 404, { error: '无效的房间连接' });
    res.writeHead(200, {
      'Content-Type': 'text/event-stream; charset=utf-8',
      'Cache-Control': 'no-cache, no-transform',
      'Connection': 'keep-alive',
      'X-Accel-Buffering': 'no'
    });
    res.write(': connected\n\n');
    clients.set(id, { res, room: code, name: room.players.get(id).name });
    send(res, 'state', roomState(room));
    send(res, 'canvas', { strokes: room.strokes });
    const ping = setInterval(() => { try { res.write(': ping\n\n'); } catch (e) {} }, 20000);
    req.on('close', () => { clearInterval(ping); leaveRoom(id); });
    return;
  }
  if (u.pathname === '/api/meta' && req.method === 'GET') {
    return json(res, 200, { categories: CATEGORIES, riddles: RIDDLES, wordCount: WORDS.length,
      durations: DURATIONS, defaultDuration: DEFAULT_ROUND_MS / 1000 });
  }
  // 静态文件
  let file = u.pathname === '/' ? '/index.html' : u.pathname;
  file = path.normalize(file).replace(/^(\.\.[/\\])+/, '');
  const full = path.join(PUBLIC, file);
  if (!full.startsWith(PUBLIC)) { res.writeHead(403); return res.end(); }
  fs.readFile(full, (err, data) => {
    if (err) { res.writeHead(404); return res.end('Not found'); }
    res.writeHead(200, { 'Content-Type': MIME[path.extname(full)] || 'application/octet-stream' });
    res.end(data);
  });
});

require('./duo')(server);
server.listen(PORT, '0.0.0.0', () => console.log('联机游戏服务已启动，端口 ' + PORT));
