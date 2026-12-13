/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** Base URL of the lab API. Empty (default) = same origin, through the Vite /api proxy. */
  readonly VITE_API_URL?: string;
}
