// Um AoE4 World e um GitHub de mentira, só com dados inventados, para testar o programa sem internet.
import http from 'http'; import fs from 'fs'; import { createHash } from 'crypto'; import { gunzipSync } from 'zlib';
const D = new URL('dados/', import.meta.url); export const EU = 1006;
export const est = { logado: true, zip: null, versao: '9.9.9', visitas: 0, fim: 0, jogo: 900001 };
const civ = ['vikings', 'english', 'french', 'rus', 'mongols'], mapas = ['Dry Arabia', 'Altai', 'Lipany'];
const jogos = (lb) => Array.from({ length: 120 }, (_, i) => { const eq = lb === 'rm_team' ? 2 : 1, w = (i * 7) % 5 < 3, t = Date.now() - i * 40 * 36e5, P = (id, r, k) => ({ player: { profile_id: id, name: id === EU ? 'Joga' : 'Rival ' + id, result: r ? 'win' : 'loss', civilization: civ[(i + k) % 5], rating: 1000, rating_diff: r ? 9 : -9, mmr: 1100 + ((i * 37 + k * 53) % 260) - 130 } }); return { game_id: 800000 - i, started_at: new Date(t).toISOString(), duration: 900 + (i * 61) % 1500, map: mapas[i % 3], map_id: 1, kind: eq === 2 ? 'rm_2v2' : 'rm_1v1', leaderboard: lb, season: 15, ongoing: false, teams: [[P(EU, w, 0), ...(eq === 2 ? [P(1003, w, 1)] : [])], [P(1001, !w, 2), ...(eq === 2 ? [P(1002, !w, 3)] : [])]] }; });
const elo = { rating: 1175, max_rating: 1278, games_count: 120, wins_count: 72, losses_count: 48, win_rate: 60, streak: 1 };
export const servidor = http.createServer((q, s) => {
  const u = new URL(q.url, 'http://x'), p = u.pathname, j = (o) => { s.setHeader('content-type', 'application/json'); s.end(JSON.stringify(o)); }; let m;
  if (p === '/casa/latest/download/versao.json') return est.zip ? j({ versao: est.versao, sha256: createHash('sha256').update(est.zip).digest('hex'), tamanho: est.zip.length, notas: [{ t: 'Novidade', n: 'Teste', x: 'Versão de teste.' }] }) : (s.statusCode = 404, s.end());
  if (p.startsWith('/casa/download/')) return s.end(est.zip);
  if ((m = /^\/api\/v0\/players\/(\d+)\/games\/(\d+)$/.exec(p))) return (s.statusCode = 404, s.end('{}'));
  if (/^\/api\/v0\/players\/\d+\/games$/.test(p)) { const si = +u.searchParams.get('since') || 0, pg = +u.searchParams.get('page') || 1, L = jogos(u.searchParams.get('leaderboard')).filter((g) => Date.parse(g.started_at) / 1000 > si); return j({ total_count: L.length, page: pg, per_page: 50, games: L.slice((pg - 1) * 50, pg * 50) }); }
  if ((m = /^\/api\/v0\/players\/(\d+)$/.exec(p))) return j({ name: +m[1] === EU ? 'Joga' : 'Rival ' + m[1], profile_id: +m[1], country: 'br', modes: { rm_1v1_elo: elo, rm_2v2_elo: elo, rm_3v3_elo: elo, rm_solo: { rank_level: 'platinum_1', rating: 1050, rank: 9000, wins_count: 12, losses_count: 9, win_rate: 57.1, streak: 2, season: 15, civilizations: [] } } });
  if (/^\/leaderboard\//.test(p)) return s.end('<p>Season 15 <span>Ends in about 2 months</span></p><div>Maps:' + mapas.map((x) => `<img src="/x.png" alt="${x}">`).join('') + '<span>Refresh in 9 days</span> <select>');
  if (/^\/players\/\d+\/games$/.test(p)) { est.visitas++; s.setHeader('content-type', 'text/html; charset=utf-8'); return s.end('<!doctype html><title>x</title>' + (est.logado ? `<a data-href="/players/${EU}-Joga/games/${est.jogo}?sig=${'0123456789abcdef'.repeat(3).slice(0, 40)}&b=1">View Summary</a>` : '<a href="/login">Sign in</a>')); }
  if (/summary$/.test(p)) { const r = JSON.parse(fs.readFileSync(new URL('resumo.json', D))); r.gameId = est.jogo; r.startedAt = est.fim - r.duration; return j(r); }
  s.statusCode = 404; s.end('{}');
});
export const replay = () => gunzipSync(fs.readFileSync(new URL('temp.rec.gz', D)));
