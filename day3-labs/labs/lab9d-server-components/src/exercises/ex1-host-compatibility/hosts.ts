/** Given. The places our widgets run in, and the oldest browser each one must support. */
export type Version = readonly [major: number, minor: number];

export interface Host {
  name: string;
  react: Version;
  browsers: { chrome: Version; firefox: Version; safari: Version };
  /** What renders React on the server: nothing, HTML only, or a framework with Server Components. */
  server: 'none' | 'html' | 'server-components';
}

export const hosts = {
  newApp: {
    name: 'New ShopOps app',
    react: [19, 3],
    browsers: { chrome: [140, 0], firefox: [147, 0], safari: [26, 0] },
    server: 'server-components',
  },
  portal: {
    name: 'Partner portal (embedded widget)',
    react: [19, 3],
    browsers: { chrome: [120, 0], firefox: [140, 0], safari: [17, 4] },
    server: 'none',
  },
  storefront: {
    name: 'Storefront (server HTML)',
    react: [19, 2],
    browsers: { chrome: [140, 0], firefox: [147, 0], safari: [18, 2] },
    server: 'html',
  },
  backOffice: {
    name: 'Old back office',
    react: [18, 3],
    browsers: { chrome: [140, 0], firefox: [147, 0], safari: [26, 0] },
    server: 'none',
  },
} satisfies Record<string, Host>;
