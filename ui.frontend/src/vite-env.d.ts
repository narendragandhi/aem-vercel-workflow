/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_AEM_URL?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
