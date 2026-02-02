const path = require('path');
const express = require('express');
const fs = require('fs');
const app = express();
const port = process.env.PORT || 3001;

// 中間件設定
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));
app.use(express.static(path.join(__dirname)));

// 資料庫檔案路徑
const dbPath = path.join(__dirname, 'database.json');
const configPath = path.join(__dirname, 'config.json');

// 讀取資料庫
function readDB() {
  try {
    const data = fs.readFileSync(dbPath, 'utf-8');
    return JSON.parse(data);
  } catch {
    return { records: [] };
  }
}

// 寫入資料庫
function writeDB(data) {
  fs.writeFileSync(dbPath, JSON.stringify(data, null, 2));
}

// 讀取設定
function readConfig() {
  try {
    const data = fs.readFileSync(configPath, 'utf-8');
    return JSON.parse(data);
  } catch {
    return { destination: '高雄左營', password: '8800' };
  }
}

// 路由：首頁
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

// 路由：後台
app.get('/admin', (req, res) => {
  res.sendFile(path.join(__dirname, 'admin.html'));
});

// API：登入
app.post('/api/login', (req, res) => {
  const { password } = req.body;
  if (password === '8800') {
    res.json({ success: true, message: '登入成功' });
  } else {
    res.status(401).json({ success: false, message: '密碼錯誤' });
  }
});

// API：取得設定（目的地等）
app.get('/api/config', (req, res) => {
  const config = readConfig();
  res.json(config);
});

// API：更新設定（移除密碼驗證）
app.post('/api/config', (req, res) => {
  const { destination } = req.body;
  const config = readConfig();
  if (destination) config.destination = destination;
  fs.writeFileSync(configPath, JSON.stringify(config, null, 2));
  res.json({ success: true, message: '設定已更新' });
});

// API：打卡（簽到／簽退）
app.post('/api/checkin', (req, res) => {
  const { name, department, destination, type, latitude, longitude, photo } = req.body;
  
  if (!name || !department) {
    return res.status(400).json({ success: false, message: '姓名和部門為必填' });
  }

  const db = readDB();
  const record = {
    id: Date.now(),
    name,
    department,
    destination,
    type,
    latitude,
    longitude,
    photo,
    timestamp: new Date().toISOString()
  };

  db.records.push(record);
  writeDB(db);

  res.json({ 
    success: true, 
    message: type === 'in' ? '簽到成功' : '簽退成功',
    record 
  });
});

// API：取得打卡紀錄
app.get('/api/records', (req, res) => {
  const db = readDB();
  res.json(db.records);
});

// 啟動伺服器
app.listen(port, () => {
  console.log('Server running on port ' + port);
});


