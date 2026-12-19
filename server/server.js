const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = process.env.PORT || 3000;
const ROOT_DIR = path.join(__dirname, '..');
const SERVER_DIR = __dirname;

// тестові режими для перевірки обробки помилок на клієнті (лише для локальної розробки):
// --delay=мс — затримка відповіді API, --fail — API завжди відповідає помилкою 500
const delayArg = process.argv.find(arg => arg.startsWith('--delay='));
const API_DELAY_MS = delayArg ? Number(delayArg.split('=')[1]) || 0 : 0;
const API_FORCE_ERROR = process.argv.includes('--fail');

// Content-Security-Policy: скрипти лише з власного сервера і зафіксованої runtime-збірки Vue з unpkg (без 'unsafe-eval' і 'unsafe-inline'),
// стилі й шрифти — власні та Google Fonts, запити fetch — лише до власного сервера
const CONTENT_SECURITY_POLICY = [
    "default-src 'self'",
    "script-src 'self' https://unpkg.com/vue@3.5.48/dist/vue.runtime.global.prod.js",
    "style-src 'self' https://fonts.googleapis.com",
    "font-src https://fonts.gstatic.com",
    "img-src 'self' data:",
    "connect-src 'self'",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'none'"
].join('; ');

// заголовки безпеки, які додаються до кожної відповіді сервера (статика, API, помилки)
const SECURITY_HEADERS = {
    'X-Content-Type-Options': 'nosniff',
    'Content-Security-Policy': CONTENT_SECURITY_POLICY,
    'Referrer-Policy': 'no-referrer'
};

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

// записує статус і заголовки відповіді разом із заголовками безпеки
function writeHead(res, status, headers) {
    res.writeHead(status, { ...SECURITY_HEADERS, ...headers });
}

function sendJson(res, status, data) {
    writeHead(res, status, { 'Content-Type': 'application/json; charset=utf-8' });
    res.end(JSON.stringify(data));
}

// API: GET /api/notes — усі конспекти, GET /api/notes?subject=... — конспекти одного предмета
// порожній результат фільтра — не помилка: сервер повертає 200 і порожній масив []
function handleApi(req, res, url) {
    if (API_FORCE_ERROR) {
        sendJson(res, 500, { error: 'Внутрішня помилка сервера (тестовий режим --fail)' });
        return;
    }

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

    sendJson(res, 200, filtered);
}

// роздача статичних файлів застосунку (index.html, css, js, зображення) з кореня проєкту
function serveStatic(req, res, url) {
    let pathname;

    try {
        pathname = decodeURIComponent(url.pathname);
    } catch (error) {
        writeHead(res, 400, { 'Content-Type': 'text/plain; charset=utf-8' });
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
        writeHead(res, 404, { 'Content-Type': 'text/plain; charset=utf-8' });
        res.end('Файл не знайдено');
        return;
    }

    fs.readFile(filePath, (error, content) => {
        if (error) {
            writeHead(res, 404, { 'Content-Type': 'text/plain; charset=utf-8' });
            res.end('Файл не знайдено');
            return;
        }

        const type = MIME_TYPES[path.extname(filePath).toLowerCase()] || 'application/octet-stream';
        writeHead(res, 200, { 'Content-Type': type });
        res.end(content);
    });
}

const server = http.createServer((req, res) => {
    const url = new URL(req.url, `http://${req.headers.host || 'localhost'}`);

    if (url.pathname.startsWith('/api/')) {
        if (API_DELAY_MS > 0) {
            setTimeout(() => handleApi(req, res, url), API_DELAY_MS);
        } else {
            handleApi(req, res, url);
        }
        return;
    }

    if (req.method !== 'GET' && req.method !== 'HEAD') {
        writeHead(res, 405, { 'Content-Type': 'text/plain; charset=utf-8' });
        res.end('Метод не підтримується');
        return;
    }

    serveStatic(req, res, url);
});

server.listen(PORT, () => {
    console.log(`Сервер запущено на http://localhost:${PORT}`);

    if (API_DELAY_MS > 0) {
        console.log(`Тестовий режим: затримка відповіді API ${API_DELAY_MS} мс`);
    }

    if (API_FORCE_ERROR) {
        console.log('Тестовий режим: API відповідає помилкою 500');
    }
});
