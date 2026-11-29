<script lang="ts">
  import { dl } from "$lib/downloader.svelte";
</script>

{#if dl.running}
  <div class="status" role="status">
    {#if dl.pct !== null && dl.pct < 1}
      <progress aria-label="Downloading" value={dl.pct}></progress>
      <span>Downloading… {Math.round(dl.pct * 100)}%</span>
    {:else}
      <progress aria-label="Working"></progress>
      <span>
        {dl.pct === null
          ? "Fetching video info… (the first download also installs yt-dlp and ffmpeg)"
          : "Converting to m4a…"}
      </span>
    {/if}
  </div>
{/if}
{#if dl.error}
  <div class="status error" role="alert">
    <span>{dl.error}</span>
    <button onclick={() => (dl.error = null)} aria-label="Dismiss">×</button>
  </div>
{/if}

<style>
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
</style>
