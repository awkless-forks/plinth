import { library, type Track } from "$lib/library.svelte";

// the track the tag editor is open on; +page.svelte mounts TagEditor.svelte while it is set
export const tagEditor = $state({ track: null as Track | null });

// the menu knows the path only, so it takes the track the library already holds
export function editTags(path: string) {
  tagEditor.track = library.tracks.find((t) => t.path === path) ?? null;
}
