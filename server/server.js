const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = process.env.PORT || 3000;
const ROOT_DIR = path.join(__dirname, '..');
const SERVER_DIR = __dirname;

const notes = JSON.parse(fs.readFileSync(path.join(__dirname, 'data', 'notes.json'), 'utf-8'));

const MIME_TYPES = {
    '.html': 'text/html; charset=utf-8',
    '.css': 'text/css; charset=utf-8',
    '.js': 'text/javascript; charset=utf-8',
    '.json': 'application/json; charset=utf-8',
    '.png': 'image/png',
    '.jpg': 'image/jpeg',
    '.jpeg': 'image/jpeg',
    '.webp': 'image/webp',
    '.avif': 'image/avif',
    '.svg': 'image/svg+xml',
    '.ico': 'image/x-icon'
};

function sendJson(res, status, data) {
    res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8' });
    res.end(JSON.stringify(data));
}

// API: GET /api/notes — усі конспекти, GET /api/notes?subject=... — конспекти одного предмета
function handleApi(req, res, url) {
    if (req.method !== 'GET') {
        sendJson(res, 405, { error: 'Метод не підтримується' });
        return;
    }

    if (url.pathname !== '/api/notes') {
        sendJson(res, 404, { error: 'Ендпоінт не знайдено' });
        return;
    }

    const subject = url.searchParams.get('subject');

    if (subject === null || subject.trim() === '') {
        sendJson(res, 200, notes);
        return;
    }

    const filtered = notes.filter(note => note.subject.toLowerCase() === subject.trim().toLowerCase());

    if (filtered.length === 0) {
        sendJson(res, 404, { error: `Конспектів з предмета «${subject}» не знайдено` });
        return;
    }

    sendJson(res, 200, filtered);
}

// роздача статичних файлів застосунку (index.html, css, js, зображення) з кореня проєкту
function serveStatic(req, res, url) {
    let pathname;

    try {
        pathname = decodeURIComponent(url.pathname);
    } catch (error) {
        res.writeHead(400, { 'Content-Type': 'text/plain; charset=utf-8' });
        res.end('Некоректна адреса');
        return;
    }

    if (pathname === '/') {
        pathname = '/index.html';
    }

    const filePath = path.normalize(path.join(ROOT_DIR, pathname));
    const isOutsideRoot = !filePath.startsWith(ROOT_DIR + path.sep);
    const isServerFile = filePath.startsWith(SERVER_DIR + path.sep);
    const isHidden = pathname.split('/').some(part => part.startsWith('.'));

    if (isOutsideRoot || isServerFile || isHidden) {
        res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
        res.end('Файл не знайдено');
        return;
    }

    fs.readFile(filePath, (error, content) => {
        if (error) {
            res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
            res.end('Файл не знайдено');
            return;
        }

        const type = MIME_TYPES[path.extname(filePath).toLowerCase()] || 'application/octet-stream';
        res.writeHead(200, { 'Content-Type': type });
        res.end(content);
    });
}

const server = http.createServer((req, res) => {
    const url = new URL(req.url, `http://${req.headers.host || 'localhost'}`);

    if (url.pathname.startsWith('/api/')) {
        handleApi(req, res, url);
        return;
    }

    if (req.method !== 'GET' && req.method !== 'HEAD') {
        res.writeHead(405, { 'Content-Type': 'text/plain; charset=utf-8' });
        res.end('Метод не підтримується');
        return;
    }

    serveStatic(req, res, url);
});

server.listen(PORT, () => {
    console.log(`Сервер запущено на http://localhost:${PORT}`);
});
