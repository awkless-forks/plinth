import { invoke } from "@tauri-apps/api/core";
import { library, setFetchedArt, albumKey, type Track } from "$lib/library.svelte";

export type FetchedLyrics = { synced: string | null; plain: string | null };

// Online look-ups, cached in app data by Rust. Nothing here writes a file: that is the tag editor's
// explicit "Save into file". Every call degrades to null offline rather than raising.
//
// A cover is fetched once per album: one track brings it home and every track of the album then
// reads it from the same cache, so the whole album costs one request.

const asked = new Set<string>();

export function ensureCover(t: Track): Promise<string | null> {
  const key = albumKey(t);
  if (!key || asked.has(key)) return Promise.resolve(null);
  asked.add(key);
  return invoke<string | null>("fetch_cover", { path: t.path })
    .then((url) => {
      if (!url) return null;
      // the album's other tracks read the cache themselves; marking them here saves those calls
      for (const x of library.tracks) {
        if (albumKey(x) === key) setFetchedArt(x.path, url);
      }
      return url;
    })
    .catch(() => {
      asked.delete(key); // offline, most likely: the next play can ask again
      return null;
    });
}

const pending = new Map<string, Promise<FetchedLyrics | null>>();

/** Lyrics for a track; the same track asked twice (the panel reopened) shares the one request. */
export const lyricsOf = (path: string) => {
  const p = pending.get(path) ?? invoke<FetchedLyrics | null>("fetch_lyrics", { path }).catch(() => null);
  pending.set(path, p);
  return p;
};
