/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_SITE_URL?: string;
  readonly VITE_STORE_WHATSAPP?: string;
  readonly VITE_STORE_EMAIL?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
