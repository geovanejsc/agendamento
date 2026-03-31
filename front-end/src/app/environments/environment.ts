declare global {
    interface Window {
        __env?: {
            apiBase?: string;
            supabaseUrl?: string;
            supabaseAnonKey?: string;
        };
    }
}

const runtimeEnvironment = typeof window !== 'undefined' ? window.__env : undefined;

export const environment = {
    apiBase: runtimeEnvironment?.apiBase || 'http://localhost:3000',
    supabaseUrl: runtimeEnvironment?.supabaseUrl || 'https://your-project.supabase.co',
    supabaseAnonKey: runtimeEnvironment?.supabaseAnonKey || 'your-anon-key'
};
