// Pure title clean-up: no runes, so `bun test` can import it

// downloads keep the video's own words in the title: "Song (Official Video) [4K]". Every word of a
// bracket group has to be one of these before the group goes, so "(feat. Drake)" and "(Live)" stay.
const NOISE = new Set([
  "official",
  "video",
  "music",
  "audio",
  "lyrics",
  "lyric",
  "visualizer",
  "visualiser",
  "hd",
  "hq",
  "4k",
  "8k",
  "1080p",
  "720p",
  "mv",
]);

const isNoise = (inner: string) => {
  const words = inner.toLowerCase().split(/[^a-z0-9]+/).filter(Boolean);
  return words.length > 0 && words.every((w) => NOISE.has(w));
};

// brackets first, then the separators a removed group leaves behind ("Song - "), then the spaces
const SEPARATORS = /^[-–—|:•\s]+|[-–—|:•\s]+$/g;

/** `title` without its download noise; also splits a "Artist - Title" title when there is no artist. */
export function cleanTitle(title: string, artist: string | null): { title: string; artist: string } {
  const stripped = title
    .replace(/\([^()[\]]*\)|\[[^()[\]]*\]/g, (m) => (isNoise(m.slice(1, -1)) ? "" : m))
    .replace(/\s+/g, " ")
    .trim()
    .replace(SEPARATORS, "")
    .trim();
  // the noise was the whole title: nothing better to offer, so leave it alone
  if (!stripped) return { title, artist: artist ?? "" };
  // no artist tag, and the title carries the credit: "Artist - Title", with a hyphen or a dash
  const split = /^(.+?)\s+[-–—]\s+(.+)$/.exec(stripped);
  if (!artist?.trim() && split) return { title: split[2], artist: split[1] };
  return { title: stripped, artist: artist ?? "" };
}
