/* 英语单词记忆 PWA — Service Worker
 *
 * 作用：首次联网打开并安装后，把应用外壳缓存到本机；之后断网也能从桌面图标启动。
 * 词库数据在 localStorage，不在本缓存里；本脚本不联网同步任何数据。
 *
 * 更新方式：修改了应用文件时，同步修改 CACHE_NAME 的版本号后重新上传。
 * 策略：导航请求缓存优先（启动最快、离线可用）；新版本由浏览器在后台检查 sw.js 后生效，
 *       通常更新后需要重新打开一次应用。
 */
'use strict';

var CACHE_PREFIX = 'wordmem-shell-';
var CACHE_NAME = CACHE_PREFIX + 'v1.1.0-pwa.1';
var SCOPE_URL = new URL('./', self.location.href);
var INDEX_URL = SCOPE_URL.href;
var APP_SHELL = [
  INDEX_URL,
  new URL('manifest.webmanifest', SCOPE_URL).href,
  new URL('icons/icon-192.png', SCOPE_URL).href,
  new URL('icons/icon-512.png', SCOPE_URL).href,
  new URL('icons/icon-maskable-192.png', SCOPE_URL).href,
  new URL('icons/icon-maskable-512.png', SCOPE_URL).href
];

self.addEventListener('install', function (event) {
  event.waitUntil(
    caches.open(CACHE_NAME).then(function (cache) {
      return cache.addAll(APP_SHELL.map(function (url) {
        return new Request(url, { cache: 'reload' });
      }));
    }).then(function () {
      return self.skipWaiting();
    })
  );
});

self.addEventListener('activate', function (event) {
  event.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.filter(function (key) {
        return key.indexOf(CACHE_PREFIX) === 0 && key !== CACHE_NAME;
      }).map(function (key) {
        return caches.delete(key);
      }));
    }).then(function () {
      return self.clients.claim();
    })
  );
});

self.addEventListener('fetch', function (event) {
  var req = event.request;
  if (req.method !== 'GET') return;

  var url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  if (req.mode === 'navigate') {
    /* 本应用只有一个页面：所有站内导航（含 ?selftest 等参数）都返回缓存的首页外壳 */
    event.respondWith(
      caches.open(CACHE_NAME).then(function (cache) {
        return cache.match(INDEX_URL).then(function (cached) {
          if (cached) return cached;
          return fetch(req);
        });
      }).catch(function () {
        return fetch(req);
      })
    );
    return;
  }

  event.respondWith(
    caches.match(req, { ignoreSearch: true }).then(function (cached) {
      if (cached) return cached;
      return fetch(req);
    })
  );
});
