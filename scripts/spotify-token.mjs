// gera o refresh token do spotify pra functions/api/now-playing.ts. o token vale 180 dias, então roda de novo quando expirar.
// no app do spotify, cadastrar o redirect uri http://127.0.0.1:8888/callback.
// rodar: SPOTIFY_CLIENT_ID=... SPOTIFY_CLIENT_SECRET=... node scripts/spotify-token.mjs
// só o token vai pro stdout; depois ele entra no .dev.vars e nos secrets de produção do pages.
import { createServer } from 'node:http';
import { execFile } from 'node:child_process';

const { SPOTIFY_CLIENT_ID: id, SPOTIFY_CLIENT_SECRET: secret } = process.env;
if (!id || !secret) {
  console.error('faltam SPOTIFY_CLIENT_ID e SPOTIFY_CLIENT_SECRET no ambiente');
  process.exit(1);
}

const redirect = 'http://127.0.0.1:8888/callback';
const state = crypto.randomUUID();
const authorize = new URL('https://accounts.spotify.com/authorize');
authorize.search = new URLSearchParams({
  client_id: id,
  response_type: 'code',
  redirect_uri: redirect,
  scope: 'user-read-currently-playing user-read-recently-played',
  state,
}).toString();

const server = createServer(async (req, res) => {
  const url = new URL(req.url, redirect);
  if (url.pathname !== '/callback') return res.writeHead(404).end();

  const code = url.searchParams.get('code');
  if (url.searchParams.get('state') !== state || !code) {
    res.writeHead(400).end('state inválido ou sem code');
    console.error(url.searchParams.get('error') ?? 'state inválido');
    process.exitCode = 1;
    return server.close();
  }

  const token = await fetch('https://accounts.spotify.com/api/token', {
    method: 'POST',
    headers: {
      Authorization: `Basic ${btoa(`${id}:${secret}`)}`,
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: new URLSearchParams({ grant_type: 'authorization_code', code, redirect_uri: redirect }),
  }).then(r => r.json());

  if (!token.refresh_token) {
    res.writeHead(500).end('falhou, veja o terminal');
    console.error(token);
    process.exitCode = 1;
  } else {
    res.end('pronto, pode fechar a aba');
    process.stdout.write(token.refresh_token);
  }
  server.close();
});

server.listen(8888, '127.0.0.1', () => {
  console.error(`abrindo ${authorize}`);
  execFile('open', [authorize.toString()]);
});
