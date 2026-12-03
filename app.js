'use strict';

const { isAbsolute } = require('node:path');

const dataDir = process.env.DATA_DIR;
if (!dataDir || !isAbsolute(dataDir)) {
  throw new Error('Set DATA_DIR to an absolute, private directory outside the web document root.');
}

const appUrl = new URL(process.env.APP_URL || '');
const usingPassenger = typeof PhusionPassenger !== 'undefined';
if (
  !['http:', 'https:'].includes(appUrl.protocol) ||
  (usingPassenger && appUrl.protocol !== 'https:') ||
  appUrl.pathname !== '/' ||
  appUrl.username || appUrl.password || appUrl.search || appUrl.hash
) {
  throw new Error('Set APP_URL to the origin of the dedicated CMS domain (HTTPS under Passenger).');
}

process.env.APP_URL = appUrl.origin;
process.env.SELF_HOSTED = 'true';
process.env.DISABLE_HOMEPAGE = 'true';
process.env.NODE_ENV ||= 'production';
process.umask(0o077);

require('./engine/server/server.js');
