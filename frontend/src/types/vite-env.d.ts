/// <reference types="vite/client" />

// Add commonly used Vite env variables here to avoid casting throughout the app
interface ImportMetaEnv {
  readonly MODE: string;
  readonly VITE_API_URL?: string;
  // Add other VITE_ prefixed variables you use here
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
