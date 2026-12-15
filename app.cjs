'use strict';

/**
 * Ponto de entrada compatível com CloudLinux Passenger / cPanel (WebTuga).
 * Em "Setup Node.js App" no cPanel, defina:
 *   Application startup file: app.cjs
 */
import('./server/index.mjs').catch((err) => {
  console.error('[Passenger Boot Error]', err);
  process.exit(1);
});
