import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import { CATALOG_ROUTE_GROUPS, CATALOG_ROUTES } from '../src/data/catalogRoutes.ts';

const catalogSource = await readFile(new URL('../public/assets/js/data.js', import.meta.url), 'utf8');

function idsFromCollection(collection) {
  const start = catalogSource.indexOf(`${collection}: [`);
  assert.notEqual(start, -1, `No se encontró la colección ${collection}`);
  const end = catalogSource.indexOf('\n  ],', start);
  assert.notEqual(end, -1, `No se encontró el cierre de ${collection}`);
  return [...catalogSource.slice(start, end).matchAll(/\bid:\s*["']([^"']+)["']/g)]
    .map(([, id]) => id);
}

test('dynamic detail routes cover every structured catalog item', () => {
  const defaultPlaylistsStart = catalogSource.indexOf('const _DEFAULT_USER_PLAYLISTS = [');
  const defaultPlaylistsEnd = catalogSource.indexOf('\n];', defaultPlaylistsStart);
  assert.notEqual(defaultPlaylistsStart, -1);
  assert.notEqual(defaultPlaylistsEnd, -1);
  const defaultPlaylistIds = [
    ...catalogSource.slice(defaultPlaylistsStart, defaultPlaylistsEnd)
      .matchAll(/\bid:\s*["']([^"']+)["']/g),
  ].map(([, id]) => id);

  const expected = {
    artist: idsFromCollection('artists'),
    album: idsFromCollection('albums'),
    playlist: [...idsFromCollection('playlists'), ...defaultPlaylistIds],
    genre: idsFromCollection('genres'),
    liked: ['liked'],
  };

  assert.deepEqual(CATALOG_ROUTE_GROUPS, expected);
  assert.ok(CATALOG_ROUTES.length > 50);
  assert.equal(
    CATALOG_ROUTES.length,
    Object.values(CATALOG_ROUTE_GROUPS).reduce((total, ids) => total + ids.length, 0),
  );
  assert.equal(new Set(CATALOG_ROUTES.map(({ type, id }) => `${type}/${id}`)).size, CATALOG_ROUTES.length);
});
