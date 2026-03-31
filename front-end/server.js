const express = require('express');
const path = require('path');

const app = express();
const port = Number(process.env.PORT) || 4200;
const browserDistDir = path.join(__dirname, 'dist', 'front-end', 'browser');

function toBrowserValue(value, fallback = '') {
    if (typeof value !== 'string') {
        return fallback;
    }

    return value;
}

app.disable('x-powered-by');

app.get('/env.js', (_req, res) => {
    const runtimeConfig = {
        apiBase: toBrowserValue(process.env.API_BASE_URL, 'http://localhost:3000'),
        supabaseUrl: toBrowserValue(process.env.SUPABASE_URL, ''),
        supabaseAnonKey: toBrowserValue(process.env.SUPABASE_ANON_KEY, '')
    };

    res.type('application/javascript');
    res.send(`window.__env = ${JSON.stringify(runtimeConfig)};`);
});

app.use(
    express.static(browserDistDir, {
        index: false,
        maxAge: '1h'
    })
);

app.get(/.*/, (_req, res) => {
    res.sendFile(path.join(browserDistDir, 'index.html'));
});

app.listen(port, () => {
    console.log(`front-end listening on port ${port}`);
});
