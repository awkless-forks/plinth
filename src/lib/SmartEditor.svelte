<script lang="ts">
  import { untrack } from "svelte";
  import X from "@lucide/svelte/icons/x";
  import { ADDED_OPS, FIELDS, NUM_OPS, SORTS, TEXT_OPS, isAddedField, isNumField, newRule, type Field, type Rule, type SmartRules } from "$lib/smart";

  // rendered only while open, so mounting is opening it; `rules` is undefined for a new playlist
  let {
    name: initialName = "New smart playlist",
    rules: initial,
    onsave,
    onclose,
  }: { name?: string; rules?: SmartRules; onsave: (name: string, rules: SmartRules) => void; onclose: () => void } = $props();

  // a copy, so Cancel leaves the playlist as it was. untrack: editing a playlist's rules must not
  // reset the boxes under the user when the list re-renders
  let name = $state(untrack(() => initialName));
  let match = $state<"all" | "any">(untrack(() => initial?.match) ?? "all");
  let rows = $state<Rule[]>(untrack(() => (initial ? initial.rules.map((r) => ({ ...r })) : [newRule()])));
  let limit = $state(untrack(() => initial?.limit?.toString()) ?? "");
  let sort = $state(untrack(() => initial?.sort) ?? "");

  const opsFor = (field: Field) =>
    field === "favorite" ? (["is", "is not"] as const) : isAddedField(field) ? ADDED_OPS : isNumField(field) ? NUM_OPS : TEXT_OPS;
  // a field's own operators: a number can't "contain", and the old choice goes
  function setField(rule: Rule, field: Field) {
    rule.field = field;
    const ops = opsFor(field);
    if (!(ops as readonly string[]).includes(rule.op)) rule.op = ops[0];
  }
  const label = (f: string) => f[0].toUpperCase() + f.slice(1);

  // an unreadable or blank limit is no limit
  const limitOf = () => {
    const n = Number.parseInt(limit, 10);
    return Number.isFinite(n) && n > 0 ? n : undefined;
  };
  // the usual "what did I just get" playlist in one click: last 30 days, newest first, 100 songs
  function recentlyAdded() {
    rows = [{ field: "added", op: "in the last", value: "30" }];
    sort = "added";
    limit = "100";
  }
  function save() {
    const trimmed = name.trim();
    if (!trimmed) return;
    onsave(trimmed, {
      match,
      rules: rows.map((r) => ({ ...r, value: r.value.trim(), upper: r.op === "between" ? r.upper?.trim() : undefined })),
      limit: limitOf(),
      sort: (sort || undefined) as SmartRules["sort"],
    });
  }
</script>

<!-- the scrim keeps a stray click off the list behind it; a click on it itself is a cancel -->
<div class="scrim" role="presentation" onclick={(e) => e.target === e.currentTarget && onclose()}>
  <div
    class="editor"
    role="dialog"
    aria-modal="true"
    aria-labelledby="smart-editor-title"
    tabindex="-1"
    onkeydown={(e) => {
      if (e.key !== "Escape") return;
      e.preventDefault();
      e.stopPropagation(); // the window's own Escape keys stay out of this
      onclose();
    }}
  >
    <form
      onsubmit={(e) => {
        e.preventDefault();
        save();
      }}
    >
      <h2 id="smart-editor-title">{initial ? "Edit rules" : "New smart playlist"}</h2>

      <label>
        <span>Name</span>
        <input bind:value={name} {@attach (el: HTMLInputElement) => el.focus()} />
      </label>

      <div class="how">
        <span>Match</span>
        <select bind:value={match} aria-label="Match every rule or any rule">
          <option value="all">all</option>
          <option value="any">any</option>
        </select>
        <span>of the rules</span>
      </div>

      <div class="head">
        <span>Field</span><span>Operator</span><span>Value</span><span></span>
      </div>
      <div class="rules">
        {#each rows as rule, i (rule)}
          {@const ops = opsFor(rule.field)}
          <div class="rule">
            <select value={rule.field} onchange={(e) => setField(rule, e.currentTarget.value as Field)} aria-label="Field">
              {#each FIELDS as f}<option value={f}>{label(f)}</option>{/each}
            </select>
            <select bind:value={rule.op} aria-label="Operator">
              {#each ops as op}<option value={op}>{op}</option>{/each}
            </select>
            {#if rule.field === "favorite"}
              <span class="note">hearted in Favorites</span>
            {:else if rule.field === "added"}
              {#if rule.op === "in the last"}
                <input inputmode="numeric" placeholder="days" bind:value={rule.value} aria-label="Days" />
              {:else}
                <input type="date" bind:value={rule.value} aria-label="Date" />
              {/if}
            {:else if rule.op === "between"}
              <div class="vals">
                <input inputmode="numeric" placeholder="from" bind:value={rule.value} aria-label="From" />
                <input inputmode="numeric" placeholder="to" bind:value={rule.upper} aria-label="To" />
              </div>
            {:else}
              <input inputmode={isNumField(rule.field) ? "numeric" : undefined} bind:value={rule.value} aria-label="Value" />
            {/if}
            <button type="button" class="icon small" onclick={() => rows.splice(i, 1)} aria-label="Remove rule">
              <X size={14} />
            </button>
          </div>
        {/each}
      </div>
      <div class="addrow">
        <button type="button" class="btn" onclick={() => rows.push(newRule())}>+ Add rule</button>
        <button type="button" class="btn" onclick={recentlyAdded}>Recently added</button>
      </div>

      <div class="extras">
        <label>
          <span>Limit</span>
          <input inputmode="numeric" placeholder="no limit" bind:value={limit} aria-label="Limit to this many tracks" />
        </label>
        <label>
          <span>Sort by</span>
          <select bind:value={sort} aria-label="Sort by">
            <option value="">library order</option>
            {#each SORTS as s}<option value={s}>{s}</option>{/each}
          </select>
        </label>
      </div>

      <div class="actions">
        <button type="button" class="btn cancel" onclick={onclose}>Cancel</button>
        <button type="submit" class="btn primary" disabled={!name.trim()}>Save</button>
      </div>
    </form>
  </div>
</div>

<style>
  /* covers the window so a stray click can't reach the list behind it */
  .scrim {
    position: fixed;
    inset: 0;
    z-index: 100;
    display: grid;
    place-items: center;
    padding: 16px;
    background: light-dark(#0003, #0007);
  }
  .editor {
    box-sizing: border-box;
    width: min(36rem, 100%);
    max-height: 100%;
    overflow-y: auto; /* a short window scrolls the dialog instead of cutting off Save */
    padding: 20px;
    border-radius: 16px;
    background: light-dark(#fff, #242424); /* a step above the page, as the queue panel is */
    box-shadow: 0 12px 32px light-dark(#0002, #0005);
  }
  form,
  .rules {
    display: flex;
    flex-direction: column;
    gap: 12px;
  }
  .rules {
    gap: 8px;
  }
  h2 {
    font-size: 16px;
  }
  label {
    display: flex;
    flex-direction: column;
    gap: 4px;
    font-size: var(--fs-small);
    color: var(--muted);
  }
  input,
  select {
    min-width: 0; /* a control's default width would push the row out of the dialog */
    height: 32px;
    padding: 0 8px;
    box-sizing: border-box;
    border: 1px solid var(--control);
    border-radius: 6px;
    background: var(--ground);
    color: var(--text);
  }
  input:focus-visible,
  select:focus-visible {
    border-color: var(--accent);
    outline: none;
  }
  select {
    cursor: pointer;
  }
  /* field, operator and value share a row; the columns may shrink so nothing leaves the dialog */
  .rule {
    display: grid;
    grid-template-columns: minmax(0, 1.1fr) minmax(0, 1.2fr) minmax(0, 1.6fr) auto;
    gap: 8px;
    align-items: center;
  }
  .vals {
    display: grid;
    grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
    gap: 6px;
    min-width: 0;
  }
  .head {
    display: grid;
    grid-template-columns: minmax(0, 1.1fr) minmax(0, 1.2fr) minmax(0, 1.6fr) auto;
    gap: 8px;
    margin-bottom: -8px;
    font-size: var(--fs-small);
    color: var(--faint);
  }
  .head span:last-child {
    width: 28px;
  }
  .how {
    display: flex;
    align-items: center;
    gap: 8px;
    font-size: var(--fs-small);
    color: var(--muted);
  }
  .note {
    font-size: var(--fs-small);
    color: var(--faint);
  }
  /* the add buttons wrap together when the dialog is narrow */
  .addrow {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
  }
  .extras {
    display: grid;
    grid-template-columns: minmax(0, 1fr) minmax(0, 1.4fr);
    gap: 12px;
  }
  /* wraps in a narrow window; the auto margin keeps Cancel and Save at the right on either line */
  .actions {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 8px;
    margin-top: 4px;
  }
  .cancel {
    margin-left: auto;
  }
  .actions .btn {
    height: 32px;
    padding: 0 14px;
  }
  .icon.small {
    width: 28px;
    height: 28px;
  }
</style>
