const express = require('express');
const path = require('path');

const app = express();

// ---------- 词库 ----------
const ADJECTIVES = [
  '可爱', '霸气', '软萌', '傲娇', '呆萌', '高冷',
  '元气', '搞怪', '酷酷', '乖巧', '机智', '佛系',
  '奶凶', '腹黑', '沙雕', '文艺', '中二', '治愈',
];

const SUFFIXES = [
  '酱', '殿下', '大人', '大王', '怪兽', '精灵',
  '骑士', '仙子', '宝宝', '仔', '喵', '汪',
  '本尊', '二世', '小分队', '联盟', '星球', '制造机',
];

const TITLES = ['小', '大', '萌', '酷', '甜', '皮', '懒', '困'];

const EMOJI = [
  '🐰', '🦊', '🐱', '🐶', '🍓', '🌟',
  '⚡', '🎀', '🌸', '🔥', '🍑', '🐼',
];

// ---------- 工具函数 ----------
function pick(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

/** 解析 count 参数：非法值（负数/非数字）回退到默认值 5，最大 20 */
function parseCount(raw) {
  const n = Number(raw);
  if (Number.isFinite(n) && n >= 1) {
    return Math.min(Math.floor(n), 20);
  }
  return 5;
}

/**
 * 根据关键词生成随机组合的昵称
 * @param {string} keyword 关键词
 * @param {number} count 生成数量
 * @returns {string[]} 昵称列表
 */
function generateNicknames(keyword, count = 5) {
  // 多种组合模式，保证关键词一定会出现在昵称里
  const patterns = [
    () => `${pick(ADJECTIVES)}${keyword}${pick(SUFFIXES)}`,
    () => `${keyword}${pick(SUFFIXES)}${pick(EMOJI)}`,
    () => `${pick(ADJECTIVES)}的${keyword}`,
    () => `${pick(TITLES)}${keyword}${pick(SUFFIXES)}`,
    () => `${pick(EMOJI)}${pick(ADJECTIVES)}${keyword}`,
    () => `${keyword}${keyword}${pick(EMOJI)}`,
    () => `${keyword}${pick(TITLES)}${pick(EMOJI)}`,
    () => `${pick(EMOJI)}${keyword}${pick(SUFFIXES)}`,
  ];

  const result = [];
  let guard = 0;
  const maxCount = parseCount(count);

  while (result.length < maxCount && guard < 200) {
    const nick = patterns[Math.floor(Math.random() * patterns.length)]();
    if (!result.includes(nick)) {
      result.push(nick);
    }
    guard += 1;
  }

  return result;
}

// ---------- 静态资源（前端页面） ----------
app.use(express.static(path.join(__dirname, '..', 'public')));

// ---------- API ----------
app.get('/api/nickname', (req, res) => {
  const keyword = String(req.query.keyword || '').trim();

  if (!keyword) {
    return res.status(400).json({ error: '缺少 keyword 参数，请传入关键词' });
  }

  const nicknames = generateNicknames(keyword, req.query.count);
  res.json({ keyword, nicknames, count: nicknames.length });
});

// 统一 404 处理
app.use((req, res) => {
  res.status(404).json({ error: 'Not Found' });
});

// 统一错误处理
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: '服务器内部错误' });
});

// ---------- 启动服务器（仅在直接运行时） ----------
const PORT = process.env.PORT || 3000;

if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`🎉 AI 趣味昵称生成器已启动：http://localhost:${PORT}`);
  });
}

module.exports = app;
