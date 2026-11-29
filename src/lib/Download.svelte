<script lang="ts">
  import LinkIcon from "@lucide/svelte/icons/link";
  import { dl, download } from "$lib/downloader.svelte";
</script>

<!-- its own accent tint and link icon keep this apart from the library search pill beside it -->
<form
  class="yt"
  onsubmit={(e) => {
    e.preventDefault();
    download();
  }}
>
  <LinkIcon size={16} aria-hidden="true" />
  <input
    type="url"
    placeholder="YouTube URL"
    aria-label="YouTube URL to strip audio from"
    bind:value={dl.url}
    disabled={dl.running}
  />
  <button type="submit" disabled={dl.running || !dl.url.trim()}>Strip audio</button>
</form>

<style>
  .yt {
    display: flex;
    align-items: center;
    flex: 0 1 19rem;
    gap: 8px;
    min-width: 10rem;
    height: 36px;
    box-sizing: border-box;
    padding: 0 4px 0 12px;
    border: 1px solid color-mix(in srgb, var(--accent) 45%, var(--control));
    border-radius: 999px;
    background: color-mix(in srgb, var(--accent) 8%, var(--ground));
    color: var(--accent);
  }
  .yt:focus-within {
    outline: 2px solid var(--accent);
    outline-offset: 2px;
  }
  .yt input {
    flex: 1;
    min-width: 0;
    border: none;
    outline: none;
    background: none;
    color: var(--text);
  }
  /* muted, not faint: the placeholder has to read at 13px against the tinted ground in both themes */
  .yt input::placeholder {
    color: var(--muted);
  }
  .yt button {
    flex: none;
    height: 28px;
    padding: 0 12px;
    border: none;
    border-radius: 999px;
    background: var(--accent);
    color: var(--on-accent);
    font-weight: 600;
    cursor: pointer;
  }
  .yt button:disabled {
    opacity: 0.4;
    cursor: default;
  }
</style>
