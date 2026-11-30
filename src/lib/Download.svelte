<script lang="ts">
  import LinkIcon from "@lucide/svelte/icons/link";
  import { dl, download } from "$lib/downloader.svelte";
</script>

<!-- YouTube red marks this as the download box, not the library search beside it -->
<form
  class="yt"
  onsubmit={(e) => {
    e.preventDefault();
    download();
  }}
>
  <label class="yt-label" for="yt-url"><LinkIcon size={16} aria-hidden="true" /><span class="yt-word">YouTube</span></label>
  <input
    id="yt-url"
    type="url"
    placeholder="Paste a video link"
    aria-label="YouTube URL to strip audio from"
    bind:value={dl.url}
    disabled={dl.running}
  />
  <button type="submit" aria-label="Strip audio" disabled={dl.running || !dl.url.trim()}>Strip<span class="wide">&nbsp;audio</span></button>
</form>

<style>
  .yt {
    display: flex;
    align-items: center;
    flex: 1 1 auto; /* takes whatever the header has left over the search pill */
    gap: 8px;
    min-width: 16rem;
    height: 36px;
    box-sizing: border-box;
    padding: 0 4px 0 14px;
    border: 1px solid var(--yt);
    border-radius: 999px;
    background: color-mix(in srgb, var(--yt) 7%, var(--ground));
  }
  .yt:focus-within {
    outline: 2px solid var(--yt);
    outline-offset: 1px;
  }
  .yt :global(svg) {
    flex: none;
    color: var(--yt);
  }
  /* names the box, so a pasted link is plainly a YouTube download and not a library search */
  .yt-label {
    display: flex;
    align-items: center;
    gap: 6px;
    flex: none;
    color: var(--yt);
    font-weight: 600;
  }
  .yt input {
    flex: 1;
    min-width: 0;
    border: none;
    outline: none;
    background: none;
    color: var(--text);
  }
  .yt input::placeholder {
    color: var(--muted);
  }
  .yt button {
    flex: none;
    height: 28px;
    padding: 0 12px;
    border: none;
    border-radius: 999px;
    background: var(--primary); /* the action stays the app's own filled button; the red only names the box */
    color: var(--on-primary);
    font-weight: 600;
    cursor: pointer;
  }
  .yt button:focus-visible {
    outline: 2px solid var(--text);
    outline-offset: 2px;
  }
  /* the label word needs the most room, so it goes first: below this the header also holds the
     online and theme buttons, and the word would cut the link's placeholder short */
  @media (max-width: 1100px) {
    .yt-word {
      display: none;
    }
  }
  /* narrow windows: the verb alone leaves the link room to show */
  @media (max-width: 900px) {
    .wide {
      display: none;
    }
  }
  .yt button:disabled {
    opacity: 0.4;
    cursor: default;
  }
</style>
