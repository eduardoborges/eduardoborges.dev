// o que estou ouvindo no spotify, ou a última música se nada estiver tocando.
// o refresh token sai de scripts/spotify-token.mjs e fica nos secrets do pages.

interface Env {
  SPOTIFY_CLIENT_ID: string;
  SPOTIFY_CLIENT_SECRET: string;
  SPOTIFY_REFRESH_TOKEN: string;
}

interface Track {
  name: string;
  artists: { name: string }[];
  external_urls: { spotify: string };
}

const API = 'https://api.spotify.com/v1/me/player';

async function accessToken(env: Env) {
  const res = await fetch('https://accounts.spotify.com/api/token', {
    method: 'POST',
    headers: {
      Authorization: `Basic ${btoa(`${env.SPOTIFY_CLIENT_ID}:${env.SPOTIFY_CLIENT_SECRET}`)}`,
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: new URLSearchParams({ grant_type: 'refresh_token', refresh_token: env.SPOTIFY_REFRESH_TOKEN }),
  });
  if (!res.ok) throw new Error(`token ${res.status}`);
  const { access_token } = (await res.json()) as { access_token: string };
  return access_token;
}

// 204 = nada tocando; item vem null em anúncio ou podcast
async function playing(auth: HeadersInit): Promise<Track | null> {
  const res = await fetch(`${API}/currently-playing`, { headers: auth });
  if (res.status === 204 || !res.ok) return null;
  const data = (await res.json()) as { is_playing: boolean; item: Track | null };
  return data.is_playing ? data.item : null;
}

async function lastPlayed(auth: HeadersInit): Promise<Track | null> {
  const res = await fetch(`${API}/recently-played?limit=1`, { headers: auth });
  if (!res.ok) throw new Error(`recently-played ${res.status}`);
  const data = (await res.json()) as { items: { track: Track }[] };
  return data.items[0]?.track ?? null;
}

export const onRequestGet = async ({ env }: { env: Env }) => {
  try {
    const auth = { Authorization: `Bearer ${await accessToken(env)}` };
    const now = await playing(auth);
    const track = now ?? (await lastPlayed(auth));
    if (!track) return Response.json({ error: 'empty' }, { status: 404 });

    return Response.json(
      {
        name: track.name,
        artist: track.artists.map(a => a.name).join(', '),
        url: track.external_urls.spotify,
        nowPlaying: now !== null,
      },
      { headers: { 'Cache-Control': 'public, max-age=30' } },
    );
  } catch (err) {
    console.error(err);
    return Response.json({ error: 'spotify' }, { status: 502 });
  }
};
