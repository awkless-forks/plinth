<script lang="ts">
  import { player, play, fmt } from "$lib/player.svelte";
  import { artistOf, sortBy, type Track } from "$lib/library.svelte";
  import { reorder } from "$lib/reorder";
  import AudioLines from "@lucide/svelte/icons/audio-lines";
  import GripVertical from "@lucide/svelte/icons/grip-vertical";
  import ArrowUp from "@lucide/svelte/icons/arrow-up";
  import ArrowDown from "@lucide/svelte/icons/arrow-down";

  let {
    tracks,
    empty = "No tracks.",
    onmenu,
    onmove,
    albumView = false,
  }: {
    tracks: Track[];
    empty?: string;
    onmenu?: (t: Track, index: number) => void;
    onmove?: (from: number, to: number) => void; // set = playlist: ≡ handles, row numbers
    albumView?: boolean; // set = single album: tag track numbers, no artist/album columns (both are in the title)
  } = $props();

  // each column carries its own label, sort key and cell text, so dropping one leaves the header and
  // the rows in step: they both walk this same array
  type Column = {
    label: string;
    sort: (t: Track) => string | number | null;
    text: (t: Track) => string | number;
    num?: boolean;
    id?: boolean; // the title column keeps the full ink
    inAlbum?: boolean; // kept in the single-album view, where artist and album would only repeat the title
  };
  const allColumns: Column[] = [
    { label: "Title", sort: (t) => t.title, text: (t) => t.title, id: true, inAlbum: true },
    { label: "Artist", sort: (t) => t.artist ?? artistOf(t), text: (t) => t.artist ?? artistOf(t) },
    { label: "Album", sort: (t) => t.album, text: (t) => t.album ?? "—" },
    { label: "Year", sort: (t) => t.year, text: (t) => t.year ?? "—", num: true, inAlbum: true },
    { label: "Time", sort: (t) => t.secs || null, text: (t) => (t.secs ? fmt(t.secs) : "—"), num: true, inAlbum: true },
  ];
  const columns = $derived(albumView ? allColumns.filter((c) => c.inAlbum) : allColumns);
  // set on the .row elements themselves: an inline custom property outranks the narrow-window
  // override that src/app.css puts on .row, so the album grid holds at every width
  const albumCols = "2.5rem 1fr 5rem 5rem";
  let sort = $state<{ col: string; dir: "asc" | "desc" } | null>(null);
  // first click ascending, second descending, third back to the list's own order.
  // keyed by label, not index: the album view drops columns, so an index would point at a different
  // column after a drill-in changes the list
  function sortOn(col: string) {
    if (sort?.col !== col) sort = { col, dir: "asc" };
    else sort = sort.dir === "asc" ? { col, dir: "desc" } : null;
  }
  // a playlist's order is its drag order, so it never sorts
  let sortCol = $derived(columns.find((c) => c.label === sort?.col));
  let shown = $derived(sortCol && !onmove ? sortBy(tracks, sortCol.sort, sort!.dir) : tracks);
  let paths = $derived(shown.map((t) => t.path));
  // a right-click (or ctrl-click) can also fire a click, which played the song;
  // skip clicks until the next real pointer press or key press
  let menued = false;
</script>

<div class="row head" class:handles={onmove} style:--cols={albumView ? albumCols : null}>
  <span class="num">#</span>
  {#each columns as col}
    {#if onmove}
      <span class:num={col.num}>{col.label}</span>
    {:else}
      <span class:num={col.num} role="columnheader" aria-sort={sort?.col === col.label ? (sort.dir === "asc" ? "ascending" : "descending") : "none"}>
        <button class="sort" class:num={col.num} onclick={() => sortOn(col.label)}>
          {col.label}
          {#if sort?.col === col.label}{#if sort.dir === "asc"}<ArrowUp size={12} />{:else}<ArrowDown size={12} />{/if}{/if}
        </button>
      </span>
    {/if}
  {/each}
</div>
<!-- keyed by index: a playlist can hold the same path twice -->
{#each shown as t, i (onmove ? i : t.path)}
  <div class="item" data-item>
    {#if onmove}
      <button class="handle" aria-label="Move {t.title} (Alt+Up/Down)" use:reorder={{ index: i, count: tracks.length, onmove }}
        ><GripVertical size={16} /></button
      >
    {/if}
    <button
      class="row"
      class:active={t.path === player.track}
      style:--cols={albumView ? albumCols : null}
      onpointerdown={(e) => (menued = e.button !== 0 || e.ctrlKey)}
      onkeydown={() => (menued = false)}
      onclick={() => !menued && play(t.path, paths, i)}
      oncontextmenu={(e) => {
        menued = true;
        if (!onmenu) return;
        e.preventDefault();
        onmenu(t, i);
      }}
    >
      <span class="num">
        {#if player.state === "playing" && t.path === player.track}<AudioLines size={14} aria-label="Playing" />{:else}{albumView
            ? (t.track_no ?? i + 1)
            : i + 1}{/if}
      </span>
      {#each columns as col}
        <span class:cell={!col.num} class:num={col.num} class:id={col.id}>{col.text(t)}</span>
      {/each}
    </button>
  </div>
{:else}
  <p class="empty">{empty}</p>
{/each}

<style>
  .sort {
    all: unset;
    position: relative;
    display: inline-flex;
    align-items: center;
    gap: 4px;
    cursor: pointer;
  }
  /* the arrow hangs right of every label, so no label moves when a column is sorted */
  .sort :global(svg) {
    position: absolute;
    left: calc(100% + 2px);
  }
  .sort:hover {
    color: var(--text);
  }
  .sort:focus-visible {
    outline: 2px solid var(--accent);
  }
  .item {
    display: flex;
  }
  .handle {
    all: unset;
    flex: none;
    display: grid;
    place-items: center;
    width: 1.5rem;
    color: var(--faint);
    cursor: grab;
    touch-action: none; /* keep pointer drags from scrolling the list */
    user-select: none;
  }
  .handles {
    padding-left: calc(1.5rem + 12px);
  }
</style>
