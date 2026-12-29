// 双人默契考验 —— 独立模块，挂载在同一个 HTTP server 上，不影响画猜逻辑
const fs = require('fs');
const path = require('path');

const QUESTIONS = [
  // 通用
  { c: '通用', q: '周末突然空出一整天，你最可能怎么过？', o: ['躺平刷手机到天黑', '约人出门吃顿好的', '宅家打游戏 / 追剧', '出门瞎逛不设目的'], ok: '这波默契值直接拉满', no: '嗯…你们对「休息」的定义不太一样' },
  { c: '通用', q: '点外卖时，你最常纠结的是？', o: ['吃啥都行，选半天', '必须吃之前吃过的那家', '看评分和图片决定', '谁推荐就吃谁说的'], ok: '外卖选择困难症同频了', no: '一个随便一个挑剔，很有画面' },
  { c: '通用', q: '如果突然中奖 5000 块，第一反应是？', o: ['先存起来再说', '立刻约顿好的', '买种草很久的东西', '给朋友 / 家人花掉'], ok: '钱包和心意都同步了', no: '一个务实一个浪漫，互补得挺好' },
  { c: '通用', q: '心情不好时，你更希望对方怎么陪？', o: ['安静待着别问', '听我吐槽就行', '带我出门散散心', '讲点笑话转移注意'], ok: '懂对方需要的陪伴方式', no: '一个想静一个想动，下次记得先问' },
  { c: '通用', q: '群聊里突然被 @ 但没看懂，你会？', o: ['先潜水装没看见', '直接问「啥意思」', '随便回个表情包糊弄', '翻聊天记录补上下文'], ok: '冲浪姿势一致', no: '一个装傻一个较真，挺好笑' },
  { c: '通用', q: '旅行时你更像哪种队友？', o: ['攻略做满三页纸', '跟着走就行', '只负责找吃的', '临时起意派'], ok: '旅行搭子认证通过', no: '规划派和随性派，出门容易吵但好玩' },
  { c: '通用', q: '半夜饿醒，最可能去干嘛？', o: ['忍着继续睡', '泡面 / 速食顶一下', '翻冰箱找剩菜', '直接点夜宵'], ok: '深夜胃表白 successfully', no: '一个自律一个放纵，夜宵局差一点就成' },
  { c: '通用', q: '收到一条很长的语音消息，你通常？', o: ['立刻点开听', '先转文字看一眼', '等有空再听', '假装没看到，晚点回「刚忙」'], ok: '语音消息处理流派一致', no: '一个秒回一个已读不回，懂的都懂' },
  { c: '通用', q: '看电影时最受不了旁边的人？', o: ['一直剧透', '不停说话', '亮着屏幕回消息', '爆米花吧唧嘴'], ok: '影院礼仪同盟成立', no: '雷点不同，但都很有道理' },
  { c: '通用', q: '如果可以瞬间学会一样东西，你选？', o: ['一门外语', '一种乐器', '做饭', '睡觉更快入睡'], ok: '愿望都撞一块了', no: '技能树点得完全不一样' },
  { c: '通用', q: '下雨天没带伞，你会？', o: ['冲回去，赌一把', '找个屋檐等雨停', '现买一把', '叫人 / 叫车来接'], ok: '雨中决策同步', no: '一个冲锋一个稳住，互补型选手' },
  { c: '通用', q: '朋友发来一张自拍，你第一句大概率是？', o: ['猛夸「好好看」', '挑个细节夸', '回个表情包', '问「这是哪儿」'], ok: '夸人天赋同频', no: '一个走心一个敷衍，但都很真实' },

  // 死党
  { c: '死党', q: '我发了一条很矫情的朋友圈，你会？', o: ['点赞不评论', '私聊问我怎么了', '评论区损我一句', '截图发群里吐槽'], ok: '损友之间不用多说', no: '一个温柔一个补刀，友情很立体' },
  { c: '死党', q: '我突然说「明天不去上班了」，你第一反应？', o: ['「又怎么了？」', '「带我一个」', '「你疯了吧」', '「先请我吃饭」'], ok: '这反应太熟了', no: '一个担心一个起哄，真朋友' },
  { c: '死党', q: '咱俩一起点奶茶，最可能怎么定？', o: ['各自点各自的', '必须点一样的', '互相抢着付钱', '谁也不让谁先选'], ok: '奶茶默契认证', no: '点单都能吵出火花，感情真好' },
  { c: '死党', q: '我干了件蠢事，你会先？', o: ['先笑够再说', '先帮我兜着', '发语音嘲讽三分钟', '装作不认识我'], ok: '笑完还是会帮，标准死党', no: '一个护短一个看戏，绝配' },
  { c: '死党', q: '如果咱俩同时迟到，会怎么解释？', o: ['一起编同一个理由', '各说各的', '谁也不解释直接装淡定', '互相甩锅'], ok: '攻守同盟已建立', no: '一个讲义气一个自保，太真实了' },
  { c: '死党', q: '约饭定时间，通常是谁先放鸽子？', o: ['说好的人', '临时加班的人', '谁都不想先定', '根本没定就默认见面'], ok: '看来谁也别笑谁', no: '鸽子王另有其人，心知肚明' },
  { c: '死党', q: '我换了个新发型，你会？', o: ['当场夸「帅 / 美」', '憋笑半天', '说「有点意思」', '直接问「谁给你剪的」'], ok: '嘴毒但真诚，很你', no: '一个捧场一个诚实，都需要' },
  { c: '死党', q: '打游戏我坑了你一把，你会？', o: ['「没事下一把」', '嘴上骂两句继续带', '截图留证据', '立刻重开一局复仇'], ok: '这队友能处', no: '一个佛系一个记仇，游戏更有趣' },
  { c: '死党', q: '我半夜发「在吗」，你心里想的是？', o: ['「又要借钱 / 帮忙」', '「出事了？」', '「装睡」', '「秒回看热闹」'], ok: '彼此太了解对方了', no: '一个警惕一个期待，白天更好笑' },
  { c: '死党', q: '要是咱俩一起开个小店，你当？', o: ['老板，负责收钱', '后厨 / 干活担当', '门面担当负责招客', '只管出主意不干活'], ok: '分工一下就定了', no: '一个想当老板一个想当顾问' },
  { c: '死党', q: '我跟你安利一部剧，你大概率？', o: ['当晚就开看', '先存着，大概率不看', '先看评分再决定', '反过来安利我别的'], ok: '安利链路畅通', no: '一个秒冲一个收藏夹吃灰' },
  { c: '死党', q: '如果只能给对方发一条消息，会发？', o: ['「有空出来吃顿饭」', '一个表情包', '「你还好吗」', '「上次那事我还没谢你」'], ok: '都不用说出口就懂了', no: '一个直球一个含蓄，都很动人' },

  // 情侣
  { c: '情侣', q: '吵架之后，谁通常先低头？', o: ['我', '对方', '谁也不先，等对方', '一起假装没事然后和好'], ok: '原来大家心里有同一本账', no: '看来对「谁先开口」记忆有出入哦' },
  { c: '情侣', q: '对方加班到很晚，你会？', o: ['发消息问要不要接', '点份夜宵过去', '留灯等，不打扰', '先睡，醒来看消息'], ok: '关心的方式对上了', no: '一个黏一个怕打扰，都是为你好' },
  { c: '情侣', q: '约会时最希望对方？', o: ['提前定好去哪', '牵着手随便走', '少看手机多看我', '负责拍照和买单'], ok: '约会剧本一致', no: '一个要惊喜一个要随意，下次商量着来' },
  { c: '情侣', q: '对方突然安静不说话，你第一反应？', o: ['「是不是生气了」', '「累了吧，不打扰」', '凑过去逗一下', '先干自己的等ta说'], ok: '情绪雷达同步', no: '一个敏感一个佛系，多问一句就好' },
  { c: '情侣', q: '吃到特别好吃的东西，会？', o: ['立刻喂对方一口', '拍下来发给我', '记下店名下次带我来', '自己闷头吃完'], ok: '好东西第一反应都是你', no: '一个分享派一个行动派' },
  { c: '情侣', q: '如果对方忘了纪念日，会？', o: ['假装不在意，其实记小本本', '直接提醒', '自己安排补上', '生气但先不说'], ok: '都是同款小心思', no: '一个直说一个憋着，记得沟通呀' },
  { c: '情侣', q: '看对方和别人聊得开心，你会？', o: ['有点小酸但不说', '大大方方不介意', '凑过去加入话题', '事后才慢慢提起'], ok: '安全感在同一频道', no: '一个坦荡一个暗搓搓，很可爱' },
  { c: '情侣', q: '两个人在家，最舒服的状态是？', o: ['各干各的但待一起', '窝一块看剧', '一起做饭', '聊八卦聊到半夜'], ok: '居家默契达标', no: '一个需要空间一个需要贴贴' },
  { c: '情侣', q: '对方说「我没事」，你通常？', o: ['信了', '追问到底', '先哄着再说', '等ta自己开口'], ok: '读心术等级一致', no: '「我没事」果然是世纪难题' },
  { c: '情侣', q: '旅行时拍合照，谁更爱拍？', o: ['我，拍到满意为止', '对方，手机里全是', '都懒得拍', '只拍对方不拍自己'], ok: '相册风格统一', no: '一个记录派一个镜头回避派' },
  { c: '情侣', q: '如果突然多出两小时空闲，会一起？', o: ['出门散步', '补觉', '窝着刷手机', '打一局游戏'], ok: '放空方式同步', no: '一个充电一个放电，也挺好' },
  { c: '情侣', q: '对方最常用来哄我的方式？', o: ['认错速度极快', '买吃的 / 送礼', '撒娇卖萌', '讲道理'], ok: '哄人招式对上了', no: '看来各有一套独门秘籍' },

  // 脑洞
  { c: '脑洞', q: '如果明天不用上班 / 上学，第一件想做的事？', o: ['睡到自然醒', '立刻出门旅行', '把收藏夹清空', '什么都不做发呆'], ok: '自由的第一口味道一样', no: '一个 charging 一个已经出发' },
  { c: '脑洞', q: '突然能听懂猫说话，你第一句会问？', o: ['「你今天吃了啥」', '「你是不是嫌弃我」', '「你到底在想什么」', '「能不能帮我把碗洗了」'], ok: '猫语十级同好', no: '一个走心一个使唤猫' },
  { c: '脑洞', q: '如果体重会自动变成智商，你想要？', o: ['越瘦越聪明，先瘦十斤', '胖点换脑子，无所谓', '先问我现在多少', '换给对方就好'], ok: '人生 priorities 一致', no: '一个卷智商一个卷身材' },
  { c: '脑洞', q: '被困电梯一小时，手机没信号，会？', o: ['按遍所有按钮', '靠墙坐下等', '开始讲冷笑话', '认真思考人生'], ok: '困住也困不住默契', no: '一个行动派一个哲学派' },
  { c: '脑洞', q: '如果可以删掉自己一段记忆，删哪个？', o: ['某次社死现场', '考试 / 加班那段', '一段难过的回忆', '啥也不删，都是我的'], ok: '连取舍都像', no: '一个断舍离一个全盘接受' },
  { c: '脑洞', q: '突然变成对方一天，最想先体验？', o: ['ta 的作息', 'ta 的手机', 'ta 的工作 / 课表', 'ta 的社交圈'], ok: '互换身份的打开方式一样', no: '一个好奇生活一个好奇秘密' },
  { c: '脑洞', q: '末日只剩最后一顿饭，点什么？', o: ['家乡味那一口', '最贵的那顿', '和对方一起随便吃', '火锅必须安排'], ok: '最后一顿也想一起', no: '一个念旧一个讲究，都挺好' },
  { c: '脑洞', q: '如果 AI 明天替你干活，你最想交出去？', o: ['回消息', '写报告 / 作业', '做决定', '起床'], ok: '解放双手清单一致', no: '一个想甩锅一个想甩脑' },
  { c: '脑洞', q: '捡到一盏实现任意愿望的灯，第一句？', o: ['「再来十盏」', '「让我中个奖」', '「先许个世界和平」', '「别让我许错词」'], ok: '谨慎又贪心，太像了', no: '一个务实一个脑洞大开' },
  { c: '脑洞', q: '如果全世界只剩一个表情包能用，选？', o: ['裂开', '狗头', '点赞', '捂脸'], ok: '表情包审美同源', no: '聊天画风要分叉了' },
  { c: '脑洞', q: '能瞬移到任何地方 5 分钟，去哪？', o: ['海边吹吹风', '最想吃的那家店', '床', '随便一个没人之地'], ok: '五分钟目的地一致', no: '一个看海一个补觉' },
  { c: '脑洞', q: '如果对方变成一只动物，你觉得是？', o: ['猫', '狗', '树懒', '企鹅'], ok: '这眼神很准', no: '看来你俩眼里的对方不太一样' }
];

const CATEGORIES = ['全部', '通用', '死党', '情侣', '脑洞'];
const ROUNDS = [5, 8, 12];
const COLORS = ['#e86b6b', '#5bb8e8'];
const NEXT_MS = 4000;

const rooms = new Map();
const clients = new Map(); // id -> res

function send(res, event, data) {
  try { res.write(`event:${event}\ndata:${JSON.stringify(data)}\n\n`); } catch (e) {}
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
function cleanName(s) { return String(s || '').trim().slice(0, 14) || '匿名玩家'; }
function newId() { return Math.random().toString(36).slice(2, 10); }
function newCode() {
  const chars = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';
  let s;
  do { s = Array.from({ length: 4 }, () => chars[Math.random() * chars.length | 0]).join(''); }
  while (rooms.has(s));
  return s;
}
function order(room) { return [...room.players.keys()]; }
function pickQuestion(room) {
  const pool = QUESTIONS.map((q, i) => ({ q, i })).filter(x => room.category === '全部' || x.q.c === room.category);
  const unused = pool.filter(x => !room.used.has(x.i));
  const list = unused.length ? unused : pool;
  const chosen = list[Math.random() * list.length | 0];
  room.used.add(chosen.i);
  return chosen.q;
}
function state(room, myId) {
  const ids = order(room);
  const me = room.players.get(myId);
  const guesserId = room.guesserId;
  const answererId = ids.find(id => id !== guesserId) || null;
  const base = {
    code: room.code, phase: room.phase, round: room.round, rounds: room.rounds,
    category: room.category, guesserId, answererId,
    myRole: room.phase === 'play' || room.phase === 'reveal' ? (myId === guesserId ? 'guess' : 'answer') : null,
    players: ids.map(id => ({ id, name: room.players.get(id).name, color: room.players.get(id).color,
      score: room.players.get(id).score, host: !!room.players.get(id).host, offline: !!room.players.get(id).offline })),
    question: room.question ? { q: room.question.q, o: room.question.o } : null,
    myChoice: me ? me.choice : null,
    partnerDone: room.players.get(ids.find(id => id !== myId))?.choice != null,
    reveal: room.phase === 'reveal' || room.phase === 'over' ? room.reveal : null,
    history: room.phase === 'over' ? room.history : [],
    titles: room.phase === 'over' ? titles(room) : null
  };
  return base;
}
function pushState(room) {
  for (const id of room.players.keys()) {
    const res = clients.get(id);
    if (res) send(res, 'state', state(room, id));
  }
}
function titles(room) {
  const total = room.history.length || 1;
  const hit = room.history.filter(h => h.match).length;
  const pct = Math.round(hit / total * 100);
  let name, desc;
  if (pct === 100) { name = '灵魂伴侣级默契'; desc = '全中！这俩人怕不是共用一个脑子'; }
  else if (pct >= 75) { name = '心有灵犀'; desc = '不用开口就知道对方选什么，稳'; }
  else if (pct >= 50) { name = '默契搭子'; desc = '大半都猜对了，相处得很舒服'; }
  else if (pct >= 25) { name = '塑料情谊'; desc = '熟悉是熟悉，就是猜不太准…'; }
  else { name = '熟悉的陌生人'; desc = '建议先一起吃顿饭补补课'; }
  const mvp = order(room).map(id => room.players.get(id)).sort((a, b) => b.score - a.score)[0];
  return { pct, hit, total, name, desc, mvp: mvp ? mvp.name : '' };
}
function nextRound(room) {
  if (room.round >= room.rounds) {
    room.phase = 'over';
    pushState(room);
    return;
  }
  clearTimeout(room.timer);
  room.round++;
  room.phase = 'play';
  const ids = order(room);
  if (ids.length !== 2) return;
  room.guesserId = ids[(room.round - 1) % 2];
  room.question = pickQuestion(room);
  for (const p of room.players.values()) p.choice = null;
  room.reveal = null;
  pushState(room);
}
function startGame(room) {
  clearTimeout(room.timer);
  room.round = 0;
  room.used = new Set();
  room.history = [];
  room.reveal = null;
  for (const p of room.players.values()) { p.score = 0; p.choice = null; }
  nextRound(room);
}
function markOffline(id) {
  clients.delete(id);
  for (const [c, room] of rooms) {
    const p = room.players.get(id);
    if (!p) continue;
    p.offline = true;
    clearTimeout(p.offlineTimer);
    pushState(room);
    // 15 秒内重连可恢复，超时才真正移出房间
    p.offlineTimer = setTimeout(() => {
      room.players.delete(id);
      clearTimeout(room.timer);
      if (room.players.size === 0) { rooms.delete(c); return; }
      const survivor = room.players.values().next().value;
      survivor.host = true;
      room.phase = 'lobby';
      room.question = null;
      room.reveal = null;
      pushState(room);
    }, 15000);
    return;
  }
}
function handleAction(room, player, msg) {
  const { type, payload = {} } = msg;
  const me = player;
  if (type === 'category') {
    if (!me.host || room.phase !== 'lobby') return;
    if (CATEGORIES.includes(payload.category)) { room.category = payload.category; pushState(room); }
    return;
  }
  if (type === 'rounds') {
    if (!me.host || room.phase !== 'lobby') return;
    if (ROUNDS.includes(Number(payload.rounds))) { room.rounds = Number(payload.rounds); pushState(room); }
    return;
  }
  if (type === 'start') {
    if (!me.host || room.phase !== 'lobby' || room.players.size !== 2) return;
    startGame(room);
    return;
  }
  if (type === 'choose') {
    if (room.phase !== 'play' || me.choice !== null) return;
    const idx = Number(payload.option);
    if (!Number.isInteger(idx) || idx < 0 || idx >= room.question.o.length) return;
    me.choice = idx;
    const ids = order(room);
    if (ids.length !== 2) return;
    const other = room.players.get(ids.find(id => id !== me.id));
    if (other.choice === null) { pushState(room); return; } // 等对方
    const guesser = room.players.get(room.guesserId);
    const answerer = room.players.get(ids.find(id => id !== room.guesserId));
    const guess = guesser.choice, answer = answerer.choice;
    const match = guess === answer;
    if (match) { guesser.score += 10; answerer.score += 10; }
    room.history.push({ q: room.question.q, guesserName: guesser.name, answererName: answerer.name,
      guess, answer, match, options: room.question.o });
    room.reveal = { guess, answer, match, guesserName: guesser.name, answererName: answerer.name,
      text: match ? room.question.ok : room.question.no, q: room.question.q, options: room.question.o };
    room.phase = 'reveal';
    pushState(room);
    clearTimeout(room.timer);
    room.timer = setTimeout(() => nextRound(room), NEXT_MS);
    return;
  }
  if (type === 'next') {
    if (room.phase !== 'reveal') return;
    clearTimeout(room.timer);
    nextRound(room);
    return;
  }
  if (type === 'again') {
    if (!me.host || room.phase !== 'over') return;
    startGame(room);
  }
}

module.exports = function registerDuo(server) {
  server.on('request', async (req, res) => {
    const u = new URL(req.url, 'http://localhost');
    const p = u.pathname;
    if (p === '/api/duo/meta' && req.method === 'GET') {
      return json(res, 200, { categories: CATEGORIES, rounds: ROUNDS, questionCount: QUESTIONS.length });
    }
    if (p === '/api/duo/create' && req.method === 'POST') {
      const b = await readBody(req);
      let code = String(b.code || '').trim().toUpperCase();
      if (code) {
        if (!/^[A-Z0-9]{4}$/.test(code)) return json(res, 400, { error: '房间号需为 4 位字母或数字' });
        if (rooms.has(code)) return json(res, 400, { error: '这个房间号已被占用，换一个吧' });
      } else code = newCode();
      const id = newId();
      const name = cleanName(b.name);
      rooms.set(code, { code, phase: 'lobby', round: 0, rounds: 8, category: '全部',
        guesserId: null, question: null, reveal: null, history: [], used: new Set(), timer: null,
        players: new Map([[id, { id, name, color: COLORS[0], score: 0, host: true, choice: null }]]) });
      return json(res, 200, { room: code, id, name });
    }
    if (p === '/api/duo/join' && req.method === 'POST') {
      const b = await readBody(req);
      const code = String(b.room || '').trim().toUpperCase();
      const room = rooms.get(code);
      if (!room) return json(res, 404, { error: '房间不存在，检查房间码' });
      if (room.players.size >= 2) return json(res, 400, { error: '这个游戏只能 2 人玩，房间已满' });
      const id = newId();
      const name = cleanName(b.name);
      room.players.set(id, { id, name, color: COLORS[1], score: 0, host: false, choice: null });
      pushState(room);
      return json(res, 200, { room: code, id, name });
    }
    if (p === '/api/duo/action' && req.method === 'POST') {
      const b = await readBody(req);
      const room = rooms.get(String(b.room || '').toUpperCase());
      const player = room && room.players.get(b.id);
      if (!room || !player) return json(res, 400, { error: '连接已失效，请重新加入' });
      handleAction(room, player, b);
      return json(res, 200, { ok: true });
    }
    if (p === '/api/duo/events' && req.method === 'GET') {
      const code = String(u.searchParams.get('room') || '').toUpperCase();
      const id = u.searchParams.get('id') || '';
      const room = rooms.get(code);
      if (!room || !room.players.has(id)) return json(res, 404, { error: '无效的房间连接' });
      res.writeHead(200, { 'Content-Type': 'text/event-stream; charset=utf-8',
        'Cache-Control': 'no-cache, no-transform', 'Connection': 'keep-alive', 'X-Accel-Buffering': 'no' });
      res.write(': connected\n\n');
      // 同一人重连时关闭旧连接（先摘除再关闭，避免旧连接 close 把玩家踢掉）
      if (clients.has(id)) { const old = clients.get(id); clients.delete(id); try { old.end(); } catch (e) {} }
      const player = room.players.get(id);
      clearTimeout(player.offlineTimer);
      player.offline = false;
      clients.set(id, res);
      send(res, 'state', state(room, id));
      pushState(room);
      const ping = setInterval(() => { try { res.write(': ping\n\n'); } catch (e) {} }, 20000);
      req.on('close', () => { clearInterval(ping); if (clients.get(id) === res) markOffline(id); });
      return;
    }
    if (p === '/duo' || p === '/duo.html') {
      const full = path.join(__dirname, 'public', 'duo.html');
      return fs.readFile(full, (err, data) => {
        if (err) { res.writeHead(404); return res.end('Not found'); }
        res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
        res.end(data);
      });
    }
  });
};
