// Worker entry: serves the site from /public and routes /api/* to the handlers in /functions.
import * as middleware from '../functions/_middleware.js';
import * as config from '../functions/api/config.js';
import * as tmdb from '../functions/api/tmdb/[[path]].js';
import * as archive from '../functions/api/archive/search.js';
import * as ytSearch from '../functions/api/youtube/search.js';
import * as ytTrending from '../functions/api/youtube/trending.js';
import * as ytInfo from '../functions/api/youtube/info.js';
import * as musicSearch from '../functions/api/music/search.js';
import * as musicTrending from '../functions/api/music/trending.js';
import * as radioSearch from '../functions/api/radio/search.js';
import * as radioClick from '../functions/api/radio/click.js';
import { fail } from '../functions/_lib/util.js';

const ROUTES = [
  ['GET', '/api/config', config.onRequestGet],
  ['GET', '/api/archive/search', archive.onRequestGet],
  ['GET', '/api/youtube/search', ytSearch.onRequestGet],
  ['GET', '/api/youtube/trending', ytTrending.onRequestGet],
  ['GET', '/api/youtube/info', ytInfo.onRequestGet],
  ['GET', '/api/music/search', musicSearch.onRequestGet],
  ['GET', '/api/music/trending', musicTrending.onRequestGet],
  ['GET', '/api/radio/search', radioSearch.onRequestGet],
  ['POST', '/api/radio/click', radioClick.onRequestPost],
];

async function route(request, env, ctx) {
  const { pathname } = new URL(request.url);
  if (!pathname.startsWith('/api/')) return env.ASSETS.fetch(request);
  const context = { request, env, params: {}, waitUntil: (p) => ctx.waitUntil(p) };
  if (pathname.startsWith('/api/tmdb/') && request.method === 'GET') {
    context.params.path = pathname.slice('/api/tmdb/'.length).split('/').filter(Boolean);
    return tmdb.onRequestGet(context);
  }
  const hit = ROUTES.find(([m, p]) => p === pathname && m === request.method);
  return hit ? hit[2](context) : fail('Unknown API route', 404);
}

export default {
  fetch(request, env, ctx) {
    return middleware.onRequest({ request, env, next: () => route(request, env, ctx) });
  },
};
