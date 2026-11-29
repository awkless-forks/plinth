import { invoke } from "@tauri-apps/api/core";
import { listen } from "@tauri-apps/api/event";
import { play } from "$lib/player.svelte";
import { library, load, type Track } from "$lib/library.svelte";

// one download at a time, shared by the URL form in the header and the status rows in main
export const dl = $state({
  url: "",
  running: false,
  error: null as string | null,
  pct: null as number | null, // 0..1; null = not started, 1 = converting
});

void listen<number>("download_progress", (e) => (dl.pct = Math.max(dl.pct ?? 0, e.payload)));

export async function download() {
  const link = dl.url.trim();
  if (!link || dl.running) return;
  dl.running = true;
  dl.error = null;
  dl.pct = null;
  try {
    const t = await invoke<Track>("download_audio", { url: link, dir: library.folder });
    if (library.folder) await load(library.folder); // sorted position + fresh tags; cache keeps it cheap
    else library.tracks = [t, ...library.tracks.filter((x) => x.path !== t.path)]; // no folder: nothing to scan
    dl.url = "";
    await play(t.path, library.tracks.map((x) => x.path));
  } catch (e) {
    dl.error = String(e); // the Rust command returns Err(String)
  } finally {
    dl.running = false;
  }
}
