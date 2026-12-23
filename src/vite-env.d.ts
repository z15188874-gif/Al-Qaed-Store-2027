/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_SITE_URL?: string;
  readonly VITE_STORE_WHATSAPP?: string;
  readonly VITE_STORE_EMAIL?: string;
  readonly VITE_DEPOSIT_ENABLED?: string;
  readonly VITE_DEPOSIT_PERCENT?: string;
  readonly VITE_DEPOSIT_WALLET_NUMBER?: string;
  readonly VITE_DEPOSIT_WALLET_LABEL?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
