const express = require('express');
const { asyncHandler } = require('./async/asyncHandler.js');
const { rateLimit } = require('./middleware/ratelimit.js');
const { timeout } = require('./middleware/timeout.js');
const multer = require('multer');
const cookieParser = require('cookie-parser');
const { requireAuth } = require('./middleware/requireAuth');

const app = express();
const port = 3000;

const upload = multer({
  dest: 'uploads/',
});

const fn = (req, res) => {
  return new Promise((resolve, reject) => {
    setTimeout(() => reject('something crashed'), 3000);
  });
};

app.use(express.json());
app.use(
  express.urlencoded({
    extended: true,
  })
);
app.use(cookieParser());
app.use((req, res, next) => {
  console.log(req.url, req.method);
  next();
});

app.use(rateLimit());

app.use(timeout);

app.get('/crash', asyncHandler(fn));

app.get('/health', (req, res) => {
  res.json({ status: 'ok', uptime: process.uptime() });
});

app.post('/users', (req, res) => {
  const { body } = req;
  const { name, email } = body;
  if (!name || !email) {
    res.status(400).json({
      error: 'missing name or email',
    });
    return;
  }

  res.status(200).json({
    status: 'created',
    user: {
      name,
      email,
    },
  });
});

app.post('/login', (req, res) => {
  const { username, password } = req.body;
  if (!username || !password) {
    res.status(400).json({ error: 'username or password is missing' });
    return;
  }

  const token = `${username}-${password}`;

  res.cookie('auth_token', token, {
    httpOnly: true,
    secure: true,
    sameSite: 'strict',
    maxAge: 24 * 60 * 60 * 1000,
  });

  res.status(200).json({
    message: 'login successful',
  });
});

app.post('/logout', (req, res) => {
  if (req.cookies.auth_token) {
    res.clearCookie('auth_token', {
      httpOnly: true,
      secure: true,
      sameSite: 'strict',
      maxAge: 24 * 60 * 60 * 1000,
    });

    res.status(200).json({
      message: 'logged out successfully',
    });
    return;
  }

  res.status(401).json({
    error: 'no auth session found',
  });
});

app.get('/profile', requireAuth, (req, res) => {
  res.json({
    message: 'request recieved',
  });
});

app.post('/upload', upload.any(), (req, res) => {
  const { files } = req;
  if (files.length > 0) {
    res.status(200).json({
      message: 'files recieved',
    });
  } else {
    res.status(400).json({
      error: 'no files attached',
    });
  }
});

app.use((req, res, next) => {
  res.status(404);
  res.send('page not found');
});

app.use((err, req, res, next) => {
  res.status(500).json({ error: err.message });
});

app.listen(port, () => {
  console.log(`Example app listening at http://localhost:${port}`);
});
