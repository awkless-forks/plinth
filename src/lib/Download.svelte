<script lang="ts">
  import { invoke } from "@tauri-apps/api/core";
  import { listen } from "@tauri-apps/api/event";
  import { revealItemInDir } from "@tauri-apps/plugin-opener";
  import { play } from "$lib/player.svelte";
  import { library, load, type Track } from "$lib/library.svelte";

  let { open }: { open: boolean } = $props();

  let url = $state("");
  let downloading = $state(false);
  let dlError = $state<string | null>(null);
  let dlPct = $state<number | null>(null); // 0..1; null = not started, 1 = converting
  let saved = $state<{ name: string; path: string } | null>(null); // where the last download landed

  // Parent folder of a path, for both / and \ separators.
  function folderName(path: string): string {
    const parts = path.split(/[\\/]+/).filter(Boolean);
    return parts.length > 1 ? parts[parts.length - 2] : (parts[0] ?? path);
  }
  $effect(() => {
    const un = listen<number>("download_progress", (e) => (dlPct = Math.max(dlPct ?? 0, e.payload)));
    return () => void un.then((f) => f());
  });

  async function download() {
    const link = url.trim();
    if (!link || downloading) return;
    downloading = true;
    dlError = null;
    dlPct = null;
    saved = null;
    try {
      const t = await invoke<Track>("download_audio", { url: link, dir: library.folder });
      if (library.folder) await load(library.folder); // sorted position + fresh tags; cache keeps it cheap
      else library.tracks = [t, ...library.tracks.filter((x) => x.path !== t.path)]; // no folder: nothing to scan
      saved = { name: folderName(t.path), path: t.path };
      url = "";
      await play(t.path, library.tracks.map((x) => x.path));
    } catch (e) {
      dlError = String(e); // the Rust command returns Err(String)
    } finally {
      downloading = false;
    }
  }
</script>

{#if open}
  <form
    class="download"
    onsubmit={(e) => {
      e.preventDefault();
      download();
    }}
  >
    <input
      type="url"
      placeholder="Paste a YouTube URL"
      bind:value={url}
      disabled={downloading}
    />
    <button type="submit" disabled={downloading || !url.trim()}>
      {downloading ? "Downloading…" : "Download audio"}
    </button>
  </form>
{/if}
{#if downloading}
  <div class="status" role="status">
    {#if dlPct !== null && dlPct < 1}
      <progress aria-label="Downloading" value={dlPct}></progress>
      <span>Downloading… {Math.round(dlPct * 100)}%</span>
    {:else}
      <progress aria-label="Working"></progress>
      <span>
        {dlPct === null
          ? "Fetching video info… (the first download also installs yt-dlp and ffmpeg)"
          : "Converting to m4a…"}
      </span>
    {/if}
  </div>
{/if}
{#if dlError}
  <div class="status error" role="alert">
    <span>{dlError}</span>
    <button onclick={() => (dlError = null)} aria-label="Dismiss">×</button>
  </div>
{/if}
{#if saved}
  {@const path = saved.path}
  <div class="status saved" role="status">
    <span>Saved to {saved.name}</span>
    <button class="reveal" onclick={() => revealItemInDir(path)}>Show in Finder</button>
    <button onclick={() => (saved = null)} aria-label="Dismiss">×</button>
  </div>
{/if}

<style>
  .download {
    display: flex;
    gap: 8px;
    margin-bottom: 20px;
  }
  .download input {
    flex: 1;
    height: 36px;
    box-sizing: border-box;
    padding: 0 14px;
    border: 1px solid var(--control);
    border-radius: 999px;
    background: var(--ground);
  }
  .download button {
    height: 36px;
    padding: 0 16px;
    border: none;
    border-radius: 999px;
    background: var(--primary);
    color: var(--on-primary);
    font-weight: 600;
    cursor: pointer;
  }
  .download button:disabled {
    opacity: 0.4;
    cursor: default;
  }
  .status {
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 8px 14px;
    margin-bottom: 20px;
    border-radius: var(--radius-row);
    background: var(--surface);
  }
  .status progress {
    flex: none;
    width: 8rem;
    accent-color: var(--accent);
  }
  .status span {
    flex: 1;
  }
  .status.error {
    color: var(--negative);
  }
  .status.error button {
    border: none;
    background: none;
    cursor: pointer;
  }
  .status.saved {
    color: var(--muted);
  }
  .status.saved span {
    color: var(--text);
  }
  .status.saved button {
    flex: none;
    padding: 0;
    border: none;
    background: none;
    color: inherit;
    font: inherit;
    cursor: pointer;
  }
  .status.saved .reveal {
    white-space: nowrap;
    text-decoration: underline;
    color: var(--accent);
  }
</style>
