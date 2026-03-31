const fs = require('fs');
const path = require('path');

const projectRoot = path.resolve(__dirname, '..');
const envPath = path.join(projectRoot, '.env');
const publicDir = path.join(projectRoot, 'public');
const runtimeEnvPath = path.join(publicDir, 'env.js');

function parseEnvFile(content) {
    return content
        .split(/\r?\n/)
        .map((line) => line.trim())
        .filter((line) => line && !line.startsWith('#'))
        .reduce((acc, line) => {
            const separatorIndex = line.indexOf('=');
            if (separatorIndex === -1) {
                return acc;
            }

            const key = line.slice(0, separatorIndex).trim();
            const value = line.slice(separatorIndex + 1).trim();

            if (!key) {
                return acc;
            }

            acc[key] = value;
            return acc;
        }, {});
}

function resolveRuntimeConfig() {
    const fileEnv = fs.existsSync(envPath)
        ? parseEnvFile(fs.readFileSync(envPath, 'utf8'))
        : {};

    return {
        apiBase: process.env.API_BASE_URL || fileEnv.API_BASE_URL || 'http://localhost:3000',
        supabaseUrl: process.env.SUPABASE_URL || fileEnv.SUPABASE_URL || '',
        supabaseAnonKey: process.env.SUPABASE_ANON_KEY || fileEnv.SUPABASE_ANON_KEY || '',
    };
}

function writeRuntimeEnvFile() {
    const runtimeConfig = resolveRuntimeConfig();

    fs.mkdirSync(publicDir, { recursive: true });
    fs.writeFileSync(
        runtimeEnvPath,
        `window.__env = ${JSON.stringify(runtimeConfig, null, 2)};\n`,
        'utf8',
    );
}

writeRuntimeEnvFile();
