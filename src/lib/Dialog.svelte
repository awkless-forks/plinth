<script lang="ts">
  import type { Snippet } from "svelte";

  // a native modal: the page behind goes inert (no Tab out, no shortcuts), Escape cancels, and focus
  // returns to where it was. Rendered only while open, so mounting is opening it.
  let {
    label,
    width = "28rem",
    changed = () => false,
    onclose,
    children,
  }: {
    label: string; // id of the heading that names the dialog
    width?: string;
    changed?: () => boolean; // edits made: then a click outside must not throw them away
    onclose: () => void;
    children: Snippet;
  } = $props();

  const back = document.activeElement as HTMLElement | null;
</script>

<dialog
  aria-labelledby={label}
  style:width="min({width}, calc(100vw - 32px))"
  {@attach (el: HTMLDialogElement) => {
    el.showModal();
    return () => back?.focus();
  }}
  oncancel={(e) => {
    e.preventDefault(); // closing is the parent's call: it unmounts this
    onclose();
  }}
  onclick={(e) => e.target === e.currentTarget && !changed() && onclose()}
>
  {@render children()}
</dialog>

<style>
  dialog {
    --dialog-bg: light-dark(#fff, #242424); /* a step above the page, as the queue panel is */
    box-sizing: border-box;
    max-height: calc(100vh - 32px);
    padding: 0; /* the content pads itself, so a click on the dialog element itself is a click outside */
    border: none;
    border-radius: 16px;
    overflow-y: auto; /* a short window scrolls the dialog; the action row stays pinned below */
    background: var(--dialog-bg);
    color: var(--text);
    box-shadow: 0 12px 32px light-dark(#0002, #0005);
  }
  dialog::backdrop {
    background: #0005; /* the backdrop sits outside the page's color-scheme, so one tint for both themes */
  }
  /* Save and Cancel stay in reach when the dialog has to scroll */
  dialog :global(.actions) {
    position: sticky;
    bottom: 0;
    padding: 12px 0 20px;
    background: var(--dialog-bg);
  }
</style>
