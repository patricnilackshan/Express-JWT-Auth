require('dotenv').config();
const express = require('express');
const crypto = require('crypto');
const jwt = require('jsonwebtoken');

const { ACCESS_TOKEN_SECRET } = process.env;
const ACCESS_TOKEN_EXPIRES_IN = process.env.ACCESS_TOKEN_EXPIRES_IN || '15m';
if (!ACCESS_TOKEN_SECRET) {
    console.error('ACCESS_TOKEN_SECRET is not set. Create a .env file (see README).');
    process.exit(1);
}

const app = express();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.set('view engine', 'ejs');

// Demo users: passwords are stored only as salted scrypt hashes.
function hashPassword(password, salt = crypto.randomBytes(16)) {
    return { salt, hash: crypto.scryptSync(password, salt, 64) };
}

function verifyPassword(password, { salt, hash }) {
    const candidate = crypto.scryptSync(password, salt, 64);
    return crypto.timingSafeEqual(candidate, hash);
}

const users = new Map([
    ['Patric', hashPassword('1234')],
    ['John', hashPassword('5678')],
]);

// Dummy hash so unknown usernames take the same time as wrong passwords.
const dummyCredential = hashPassword('dummy-password');

const posts = [
    { username: "Patric", title: "Post 1" },
    { username: "John", title: "Post 2" }
];

// Middleware for token authentication
function authenticateToken(req, res, next) {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];
    if (!token) return res.sendStatus(401);
    
    jwt.verify(token, ACCESS_TOKEN_SECRET, { issuer: 'patric' }, (err, user) => {
        if (err) return res.sendStatus(403);
        req.user = user;
        next();
    });
}

// Routes
app.get('/posts', authenticateToken, (req, res) => {
    res.json(posts.filter(post => post.username === req.user.name));
});

app.get('/home', (req, res) => {
    res.send('Home Page');
});

app.post('/login', (req, res) => {
    const { username, password } = req.body;
    if (typeof username !== 'string' || typeof password !== 'string') {
        return res.status(400).json({ error: 'username and password are required' });
    }

    const credential = users.get(username);
    const valid = verifyPassword(password, credential || dummyCredential) && Boolean(credential);
    if (!valid) return res.status(401).json({ error: 'Invalid username or password' });

    const accessToken = jwt.sign({ name: username }, ACCESS_TOKEN_SECRET, {
        expiresIn: ACCESS_TOKEN_EXPIRES_IN,
        issuer: 'patric',
    });
    res.json({ accessToken, expiresIn: ACCESS_TOKEN_EXPIRES_IN });
});

app.get('/login', (req, res) => {
    res.render('login.ejs');
});

// Start the server
const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});
