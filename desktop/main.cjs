const { app, BrowserWindow } = require('electron');
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');

const root = app.isPackaged
    ? path.join(process.resourcesPath, 'simulator')
    : path.resolve(__dirname, '..', 'ts', 'dist');

const mime = {
    '.html': 'text/html',
    '.js': 'text/javascript',
    '.css': 'text/css',
    '.json': 'application/json',
    '.txt': 'text/plain',
    '.png': 'image/png',
    '.svg': 'image/svg+xml',
    '.woff': 'font/woff',
    '.woff2': 'font/woff2',
    '.ttf': 'font/ttf',
    '.ico': 'image/x-icon',
    '.wasm': 'application/wasm'
};

let server;
let window;

function startServer() {
    return new Promise((resolve, reject) => {
        server = http.createServer((req, res) => {
            let pathname;

            try {
                pathname = decodeURIComponent(
                    new URL(req.url, 'http://localhost').pathname
                );
            } catch {
                res.writeHead(400).end();
                return;
            }

            if (pathname === '/')
                pathname = '/circuitjs.html';

            const file = path.resolve(root, '.' + pathname);

            if (!file.startsWith(root + path.sep)) {
                res.writeHead(403).end();
                return;
            }

            fs.stat(file, (err, stat) => {
                if (err || !stat.isFile()) {
                    res.writeHead(404).end();
                    return;
                }

                res.setHeader(
                    'Content-Type',
                    mime[path.extname(file)] || 'application/octet-stream'
                );

                res.setHeader(
                    'Content-Security-Policy',
                    "default-src 'self' data: blob:; " +
                    "script-src 'self'; style-src 'self' 'unsafe-inline'; " +
                    "connect-src 'self'"
                );

                fs.createReadStream(file)
                    .on('error', () => res.destroy())
                    .pipe(res);
            });
        });

        server.once('error', reject);
        server.listen(0, '127.0.0.1', () => {
            resolve(`http://127.0.0.1:${server.address().port}`);
        });
    });
}

function createWindow(origin) {
    window = new BrowserWindow({
        icon: path.join(__dirname, 'icon.png'),
        width: 1440,
        height: 900,
        minWidth: 900,
        minHeight: 600,
        backgroundColor: '#0b0f19',
        autoHideMenuBar: true,
        webPreferences: {
            nodeIntegration: false,
            contextIsolation: true,
            sandbox: true
        }
    });

    window.webContents.setWindowOpenHandler(() => ({
        action: 'deny'
    }));

    window.webContents.on('will-navigate', (event, url) => {
        if (new URL(url).origin !== origin)
            event.preventDefault();
    });

    window.loadURL(origin + '/circuitjs.html');
}

app.setName('Z-Circuit Studio');

app.whenReady().then(async () => {
    const origin = await startServer();
    createWindow(origin);
}).catch(error => {
    console.error(error);
    app.quit();
});

app.on('window-all-closed', () => app.quit());

app.on('before-quit', () => {
    if (server) server.close();
});