/* The journal: one timeline for everything you have written here.

   The point of this page is not a new feature. It is the missing exit: every
   room wrote to the same local profile, and nothing gathered the writing back
   up or let it leave the browser. There is no sync and no account, so an
   export is the only honest way to make it yours.

   What changed in this pass: it is no longer read-only. An entry can be found
   (search), read, corrected and deleted, and a backup can be brought back in.
   Every edit names the exact place it came from — the star with that id, that
   reflection, that room note — so correcting a line here changes the same line
   the room shows, rather than making a second copy that slowly disagrees. */

import { RELATIONSHIP_ROOM } from "./library.js?v=20261212T185707";
import { ASSESSMENTS } from "./content.js?v=20261212T185707";
import * as sky from "./app.js?v=20261212T185707";

const esc = sky.escapeHtml;

const FILTERS = [
  ["all", "Everything"],
  ["writing", "Writing"],
  ["practice", "Practices"],
  ["assessment", "Assessments"],
  ["checkin", "Check-ins"],
];

const KIND_LABEL = {
  writing: "Writing",
  practice: "Practice",
  assessment: "Assessment",
  checkin: "Check-in",
};

let filter = "all";
let query = "";
/* Which entry is open in the editor, and which one is waiting for a second
   press before it is deleted. Both are indexes into `shown`, the list last
   painted, so a repaint can never point at a different entry. */
let editing = null;
let confirming = null;
let shown = [];
let pendingRestore = null;

function when(ts) {
  return new Date(ts).toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" });
}

function time(ts) {
  return new Date(ts).toLocaleTimeString(undefined, { hour: "2-digit", minute: "2-digit" });
}

/* Everything that has a timestamp becomes one entry. Nothing is paraphrased:
   the text shown is the text that was saved.

   `src` is the way back to that text. Entries without one (a practice that was
   simply kept, an assessment score) are real history but not editable prose,
   so they are shown without an edit control instead of offering one that
   cannot work. */
function entries() {
  const s = sky.load();
  const out = [];
  const add = (kind, at, title, body, href, src) => {
    if (!at || !body) return;
    out.push({ kind, at, title, body, href, src: src || null });
  };

  (s.stars || []).forEach((star) =>
    add(
      "writing",
      star.createdAt,
      "An intention in your sky",
      `${star.text}${star.moment ? ` · ${star.moment}` : ""}`,
      "/dashboard",
      { t: "star", id: star.id, field: "text", limit: 160, editedAt: star.editedAt }
    )
  );

  (s.reflections || []).forEach((r, i) =>
    add("writing", r.createdAt, `After: ${r.title}`, r.text, `/studio?ex=${r.exerciseId}`, {
      t: "reflection",
      i,
      field: "text",
      limit: 4000,
      editedAt: r.editedAt,
    })
  );

  (s.persp || []).forEach((p, i) =>
    add("writing", p.at, `A different read — ${p.scenario}`, p.text, "/signature#perspective", {
      t: "persp",
      i,
      field: "text",
      limit: 4000,
      editedAt: p.editedAt,
    })
  );

  (s.dialogue || []).forEach((d, i) =>
    add("writing", d.at, `Reframe — “${d.thought}”`, d.reframe, "/signature#dialogue", {
      t: "dialogue",
      i,
      field: "reframe",
      limit: 4000,
      editedAt: d.editedAt,
    })
  );

  (s.unsent || []).forEach((u, i) =>
    add(
      "writing",
      u.at,
      "Unsent words",
      `${u.text}${u.need ? `\n\nWhat I needed underneath: ${u.need}` : ""}`,
      "/signature#unsent",
      { t: "unsent", i, field: "text", limit: 4000, editedAt: u.editedAt }
    )
  );

  Object.entries(s.room || {}).forEach(([id, note]) => {
    const area = RELATIONSHIP_ROOM.find((r) => r.id === id);
    add("writing", note.at, `Relationship room — ${area ? area.title : id}`, note.text, "/signature#room", {
      t: "room",
      id,
      field: "text",
      limit: 4000,
      editedAt: note.editedAt,
    });
  });

  if (s.weeklyIntent && s.weeklyIntent.text) {
    add("writing", s.weeklyIntent.at, "The week's intention", s.weeklyIntent.text, "/signature#journey", {
      t: "weeklyIntent",
      field: "text",
      limit: 4000,
      editedAt: s.weeklyIntent.editedAt,
    });
  }
  if (s.plan && s.plan.intention) {
    add("writing", s.plan.intentionAt || null, "This week, I want to", s.plan.intention, "/signature#journey", {
      t: "plan",
      field: "intention",
      limit: 4000,
    });
  }
  if (s.plan && s.plan.review) {
    add("writing", s.plan.reviewAt || null, "The week in review", s.plan.review, "/signature#journey", {
      t: "plan",
      field: "review",
      limit: 4000,
    });
  }

  /* Kept practices and assessment scores are counts rather than prose. They
     stay in the timeline because they are part of the record, without an edit
     button that would have nothing to save. */
  (s.practices || []).forEach((p) =>
    add("practice", p.at, `Sat with: ${p.title}`, `${p.minutes} minute${p.minutes === 1 ? "" : "s"} kept. Nothing was scored.`, `/studio?ex=${p.exerciseId}`)
  );

  const history = s.assessmentHistory || {};
  const ids = new Set([...Object.keys(history), ...Object.keys(s.results || {})]);
  ids.forEach((id) => {
    const a = ASSESSMENTS.find((x) => x.id === id);
    const name = a ? a.title : id;
    const takes = Array.isArray(history[id]) && history[id].length ? history[id] : s.results[id] ? [s.results[id]] : [];
    takes.forEach((take) =>
      add("assessment", take.at, name, `${take.title} · ${take.pct} out of 100. A reflection, not a diagnosis.`, `/assessments/?a=${id}`)
    );
  });

  (s.checkins || []).forEach((c, i) =>
    add(
      "checkin",
      c.at,
      c.source === "home" || !c.intensity
        ? `${c.emotion} · ${c.context}`
        : `${c.emotion} · ${c.intensity}/5 · ${c.context}`,
      c.note || "Logged without a note.",
      "/journal",
      { t: "checkin", i, field: "note", limit: 2000, editedAt: c.editedAt }
    )
  );

  return out.sort((a, b) => b.at - a.at);
}

function matches(entry) {
  if (!query) return true;
  const hay = `${entry.title} ${entry.body}`.toLowerCase();
  return hay.includes(query);
}

function visible(all) {
  return all.filter((e) => (filter === "all" || e.kind === filter) && matches(e));
}

/* ---------------- changing what was written ----------------

   Each source is addressed by the same key the entry was built from. A save
   re-reads the state, changes only that field, and writes it back, so nothing
   else on the page can be overwritten by a stale copy. */

function applyEdit(src, text) {
  const clean = String(text || "").trim().slice(0, src.limit || 4000);
  if (!clean) return false;
  const s = sky.load();
  const now = Date.now();
  switch (src.t) {
    case "star": {
      const star = (s.stars || []).find((x) => x.id === src.id);
      if (!star) return false;
      star.text = clean;
      star.editedAt = now;
      break;
    }
    case "reflection": {
      const item = (s.reflections || [])[src.i];
      if (!item) return false;
      item.text = clean;
      item.editedAt = now;
      break;
    }
    case "persp": {
      const item = (s.persp || [])[src.i];
      if (!item) return false;
      item.text = clean;
      item.editedAt = now;
      break;
    }
    case "dialogue": {
      const item = (s.dialogue || [])[src.i];
      if (!item) return false;
      item.reframe = clean;
      item.editedAt = now;
      break;
    }
    case "unsent": {
      const item = (s.unsent || [])[src.i];
      if (!item) return false;
      item.text = clean;
      item.editedAt = now;
      break;
    }
    case "room": {
      if (!s.room || !s.room[src.id]) return false;
      s.room[src.id].text = clean;
      s.room[src.id].editedAt = now;
      break;
    }
    case "weeklyIntent": {
      if (!s.weeklyIntent) return false;
      s.weeklyIntent.text = clean;
      s.weeklyIntent.editedAt = now;
      break;
    }
    case "plan": {
      if (!s.plan) return false;
      s.plan[src.field] = clean;
      break;
    }
    case "checkin": {
      const item = (s.checkins || [])[src.i];
      if (!item) return false;
      item.note = clean;
      item.editedAt = now;
      break;
    }
    default:
      return false;
  }
  sky.save(s);
  return true;
}

function applyDelete(src) {
  const s = sky.load();
  switch (src.t) {
    case "star":
      s.stars = (s.stars || []).filter((x) => x.id !== src.id);
      /* A removed star must not stay "tonight's focus" by name. */
      if (s.focused === src.id) s.focused = null;
      break;
    case "reflection":
      (s.reflections || []).splice(src.i, 1);
      break;
    case "persp":
      (s.persp || []).splice(src.i, 1);
      break;
    case "dialogue":
      (s.dialogue || []).splice(src.i, 1);
      break;
    case "unsent":
      (s.unsent || []).splice(src.i, 1);
      break;
    case "room":
      if (s.room) delete s.room[src.id];
      break;
    case "weeklyIntent":
      delete s.weeklyIntent;
      break;
    case "plan":
      if (s.plan) delete s.plan[src.field];
      break;
    case "checkin":
      (s.checkins || []).splice(src.i, 1);
      break;
    default:
      return false;
  }
  sky.save(s);
  return true;
}

/* ---------------- backup in ----------------

   The export already existed; without an import it was a one-way door out of
   a browser. Merge is the safe default: it only ever adds things that are not
   already here. Replace is offered second, behind a confirmation, because it
   is the one action on this page that can lose writing. */

const RESTORABLE = [
  "profile", "stars", "focused", "kept", "social", "favorites", "reflections",
  "practices", "results", "interests", "sign", "persp", "dialogue", "unsent",
  "room", "weeklyIntent", "plan", "checkins", "assessmentHistory", "worksheets",
];

function countEntries(state) {
  const n = (v) => (Array.isArray(v) ? v.length : 0);
  return (
    n(state.stars) +
    n(state.reflections) +
    n(state.persp) +
    n(state.dialogue) +
    n(state.unsent) +
    n(state.checkins) +
    n(state.practices) +
    Object.keys(state.room || {}).length
  );
}

function mergeInto(base, extra, depth = 0) {
  let added = 0;
  if (Array.isArray(base) && Array.isArray(extra)) {
    const seen = new Set(base.map((v) => JSON.stringify(v)));
    for (const item of extra) {
      const key = JSON.stringify(item);
      if (seen.has(key)) continue;
      base.push(item);
      seen.add(key);
      added += 1;
    }
    return added;
  }
  if (base && extra && typeof base === "object" && typeof extra === "object" && depth < 4) {
    // Imported backups are untrusted data. Never traverse inherited properties
    // or assign prototype-related keys while merging nested records.
    const blockedKeys = new Set(["__proto__", "prototype", "constructor"]);
    for (const [key, value] of Object.entries(extra)) {
      if (blockedKeys.has(key)) continue;
      if (!Object.hasOwn(base, key) || base[key] == null) {
        base[key] = value;
        added += 1;
      } else {
        added += mergeInto(base[key], value, depth + 1);
      }
    }
  }
  return added;
}

function plainRecord(value) {
  return !!value && typeof value === "object" && !Array.isArray(value);
}

/* A version number alone is not enough: malformed fields can make the journal
   crash later when it treats a value as a list or record. Missing fields stay
   valid for older version-2 backups; present fields must have the right shape. */
function readPayload(payload) {
  const candidate = payload && payload.state ? payload.state : payload;
  if (!plainRecord(candidate) || candidate.version !== 2) return null;

  const arrays = [
    "stars", "kept", "favorites", "reflections", "practices", "interests",
    "persp", "dialogue", "unsent", "checkins", "worksheets",
  ];
  if (arrays.some((key) => key in candidate && !Array.isArray(candidate[key]))) return null;

  const records = ["social", "results", "room", "assessmentHistory"];
  if (records.some((key) => key in candidate && !plainRecord(candidate[key]))) return null;

  if ("profile" in candidate && candidate.profile !== null && !plainRecord(candidate.profile)) return null;
  if ("focused" in candidate && candidate.focused !== null && typeof candidate.focused !== "string") return null;
  if ("sign" in candidate && candidate.sign !== null && typeof candidate.sign !== "string") return null;
  for (const key of ["weeklyIntent", "plan"]) {
    if (key in candidate && candidate[key] !== null && !plainRecord(candidate[key])) return null;
  }
  if ("room" in candidate && Object.values(candidate.room).some((value) => !plainRecord(value))) return null;
  if ("assessmentHistory" in candidate && Object.values(candidate.assessmentHistory).some((value) => !Array.isArray(value))) return null;
  return candidate;
}

async function chooseFile(file) {
  if (Number(file && file.size) > 10 * 1024 * 1024) {
    note("That backup is larger than 10 MB. Nothing was changed.");
    return;
  }
  let payload;
  try {
    payload = JSON.parse(await file.text());
  } catch {
    note("That file could not be read as JSON. Nothing was changed.");
    return;
  }
  const candidate = readPayload(payload);
  if (!candidate) {
    note("That file is not a ShiftedMind journal backup, or it comes from an older version. Nothing was changed.");
    return;
  }
  pendingRestore = candidate;
  const whenMade = payload && payload.exportedAt ? new Date(payload.exportedAt).toLocaleString() : "unknown date";
  const has = countEntries(candidate);
  const summary = document.querySelector("[data-restore-summary]");
  summary.hidden = false;
  summary.innerHTML = `
    <p class="small" style="margin:0 0 0.55rem">
      This backup was made ${esc(whenMade)} and holds <b>${has}</b> writable ${has === 1 ? "entry" : "entries"}.
      Choose what to do with it — nothing has been changed yet.
    </p>
    <div class="chips" style="margin-top:0">
      <button class="chip" type="button" data-restore-merge>Add what is missing (safest)</button>
      <button class="chip" type="button" data-restore-replace>Replace everything…</button>
      <button class="chip" type="button" data-restore-cancel>Cancel</button>
    </div>
    <p class="small" data-restore-warn hidden style="margin:0.55rem 0 0"></p>`;
  summary.querySelector("[data-restore-merge]").addEventListener("click", doMerge);
  summary.querySelector("[data-restore-cancel]").addEventListener("click", clearRestore);
  summary.querySelector("[data-restore-replace]").addEventListener("click", () => {
    const warn = summary.querySelector("[data-restore-warn]");
    warn.hidden = false;
    warn.innerHTML = `This replaces the current profile, stars, journal entries and reflections with the backup. Your sound, voice and motion preferences are not changed. It cannot be undone. <button class="chip" type="button" data-restore-confirm>Yes, replace it all</button>`;
    warn.querySelector("[data-restore-confirm]").addEventListener("click", doReplace);
  });
}

function doMerge() {
  if (!pendingRestore) return;
  const s = sky.load();
  let added = 0;
  for (const key of RESTORABLE) {
    if (!(key in pendingRestore)) continue;
    if (!(key in s) || s[key] == null) {
      s[key] = pendingRestore[key];
      added += 1;
    } else {
      added += mergeInto(s[key], pendingRestore[key]);
    }
  }
  sky.save(s);
  clearRestore();
  paint();
  note(`Merged. ${added} new ${added === 1 ? "item" : "items"} added; nothing already here was changed.`);
}

function doReplace() {
  if (!pendingRestore) return;
  sky.save(pendingRestore);
  /* load() fills in any field the backup predates and writes it back, so the
     app never runs against a half-shaped save. */
  sky.load();
  clearRestore();
  paint();
  note("Replaced. Your journal now holds exactly what the backup held.");
}

function clearRestore() {
  pendingRestore = null;
  const summary = document.querySelector("[data-restore-summary]");
  if (summary) {
    summary.hidden = true;
    summary.innerHTML = "";
  }
  const input = document.querySelector("[data-restore-input]");
  if (input) input.value = "";
}

function paintSearchCount(total, count) {
  const el = document.querySelector("[data-count]");
  if (!el) return;
  const bits = [];
  if (query) bits.push(`${count} of ${total} match “${query}”`);
  else bits.push(`${total} ${total === 1 ? "entry" : "entries"}`);
  el.textContent = bits.join(" · ");
}

export function mount() {
  sky.mountChrome("/journal");
  sky.mountFooter();

  document.querySelector("[data-filters]").innerHTML = FILTERS.map(
    ([key, label]) => `<button class="chip" type="button" data-filter="${key}" aria-pressed="${filter === key}">${label}</button>`
  ).join("");
  document.querySelector("[data-filters]").querySelectorAll("[data-filter]").forEach((b) =>
    b.addEventListener("click", () => {
      filter = b.getAttribute("data-filter");
      document.querySelector("[data-filters]").querySelectorAll("[data-filter]").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
      paint();
    })
  );

  const search = document.querySelector("[data-search]");
  const clear = document.querySelector("[data-search-clear]");
  if (search) {
    search.addEventListener("input", () => {
      query = search.value.trim().toLowerCase();
      if (clear) clear.hidden = !query;
      paint();
    });
  }
  if (clear) {
    clear.addEventListener("click", () => {
      search.value = "";
      query = "";
      clear.hidden = true;
      search.focus();
      paint();
    });
  }

  document.querySelector("[data-export-json]").addEventListener("click", () => {
    const s = sky.load();
    const payload = {
      app: "ShiftedMind",
      edition: "free",
      note: "Exported from this browser. Nothing here was ever uploaded.",
      exportedAt: new Date().toISOString(),
      state: s,
    };
    download(`shiftedmind-journal-${stamp()}.json`, JSON.stringify(payload, null, 2), "application/json");
    note("Exported as JSON. Keep it somewhere you trust — it is also the file this page can read back in.");
  });

  document.querySelector("[data-export-text]").addEventListener("click", async () => {
    const text = readable();
    try {
      await navigator.clipboard.writeText(text);
      note(`Copied ${entries().length} entries as plain text.`);
    } catch {
      download(`shiftedmind-journal-${stamp()}.txt`, text, "text/plain");
      note("Copied text is blocked in this browser, so it downloaded instead.");
    }
  });

  const restore = document.querySelector("[data-restore-input]");
  if (restore) {
    restore.addEventListener("change", () => {
      const file = restore.files && restore.files[0];
      if (file) chooseFile(file);
    });
  }

  /* One listener for the list: every Edit and Delete button is re-created on
     each paint, so attaching to each one would leak a handler per repaint. */
  const host = document.querySelector("[data-list]");
  host.addEventListener("click", (event) => {
    const button = event.target.closest("button");
    if (!button) return;
    const at = Number(button.getAttribute("data-at"));
    const entry = shown[at];
    if (!entry || !entry.src) return;

    if (button.hasAttribute("data-edit")) {
      editing = { at, draft: editableText(entry) };
      confirming = null;
      paint();
      const field = host.querySelector("[data-editor]");
      if (field) {
        field.focus();
        field.setSelectionRange(field.value.length, field.value.length);
      }
      return;
    }
    if (button.hasAttribute("data-save")) {
      const field = host.querySelector("[data-editor]");
      if (!field) return;
      if (!applyEdit(entry.src, field.value)) {
        note("That entry could not be saved. Nothing was changed.");
        return;
      }
      editing = null;
      paint();
      note("Saved. The room this came from shows the corrected line too.");
      return;
    }
    if (button.hasAttribute("data-cancel")) {
      editing = null;
      paint();
      return;
    }
    if (button.hasAttribute("data-del")) {
      confirming = at;
      editing = null;
      paint();
      return;
    }
    if (button.hasAttribute("data-del-yes")) {
      if (applyDelete(entry.src)) {
        confirming = null;
        paint();
        note("Deleted. Nothing else was touched.");
      }
      return;
    }
    if (button.hasAttribute("data-del-no")) {
      confirming = null;
      paint();
    }
  });

  paint();
}

function stamp() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

function download(name, text, type) {
  const url = URL.createObjectURL(new Blob([text], { type }));
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}

function note(message) {
  const el = document.querySelector("[data-note]");
  if (!el) return;
  el.textContent = message;
  el.hidden = false;
}

/* A readable copy: grouped under its date, one entry at a time, with the
   heading and the words only. The old version was a wall of timestamps. */
function readable() {
  const all = entries();
  const s = sky.load();
  const name = s.profile ? s.profile.name : "Stargazer";
  const lines = [
    `ShiftedMind — journal for ${name}`,
    `Exported ${new Date().toLocaleString()}`,
    "Everything below was written in one browser and never uploaded.",
    "",
  ];
  let day = "";
  all.forEach((e) => {
    const key = when(e.at);
    if (key !== day) {
      day = key;
      lines.push("");
      lines.push(key.toUpperCase());
      lines.push("".padEnd(Math.min(key.length + 12, 40), "—"));
    }
    lines.push(`${time(e.at)} · ${KIND_LABEL[e.kind]}`);
    lines.push(e.title);
    e.body.split("\n").forEach((line) => lines.push(`  ${line}`));
    lines.push("");
  });
  return lines.join("\n");
}

function editableText(entry) {
  /* The unsent-words entry shows the need underneath as part of its body; the
     editable field is only the message itself, so strip the tail back off. */
  if (entry.src && entry.src.t === "unsent") {
    const s = sky.load();
    const item = (s.unsent || [])[entry.src.i];
    return item ? item.text : entry.body;
  }
  return entry.body;
}

function entryHtml(entry, at) {
  const isEditing = editing && editing.at === at;
  const isConfirming = confirming === at;
  const tools = entry.src
    ? `<div class="journal-tools">
        ${
          isEditing
            ? `<button class="chip" type="button" data-save data-at="${at}">Save</button>
               <button class="chip" type="button" data-cancel data-at="${at}">Cancel</button>`
            : `<button class="chip" type="button" data-edit data-at="${at}">Edit</button>`
        }
        ${
          isConfirming
            ? `<button class="chip chip--danger" type="button" data-del-yes data-at="${at}">Delete this? Yes</button>
               <button class="chip" type="button" data-del-no data-at="${at}">Keep it</button>`
            : `<button class="chip" type="button" data-del data-at="${at}">Delete</button>`
        }
      </div>`
    : "";

  const body = isEditing
    ? `<label class="small" for="editor-${at}" style="color:var(--ink-mute)">Correct this entry — the room it came from updates too.</label>
       <textarea class="instrument" id="editor-${at}" data-editor maxlength="${entry.src.limit || 4000}">${esc(
        editing.draft
      )}</textarea>`
    : entry.body
        .split("\n")
        .filter((line, i, all) => line || i < all.length - 1)
        .map((line) => (line ? `<p>${esc(line)}</p>` : "<p>&nbsp;</p>"))
        .join("");

  return `<article class="card journal-entry" data-at="${at}" data-kind="${entry.kind}">
    <div class="journal-meta">
      <span class="tag">${KIND_LABEL[entry.kind]}</span>
      <time datetime="${new Date(entry.at).toISOString()}">${when(entry.at)} · ${time(entry.at)}</time>
      ${entry.src && entry.src.editedAt ? `<span class="tag tag--quiet">edited</span>` : ""}
    </div>
    <h3>${esc(entry.title)}</h3>
    ${body}
    ${!isEditing && entry.href ? `<a class="small journal-link" href="${entry.href}">Open where this lives →</a>` : ""}
    ${tools}
  </article>`;
}

function paintRecord() {
  const s = sky.load();
  const days = sky.keptLast30(s);
  const kept = days.filter((d) => d.kept).length;
  const dots = document.querySelector("[data-dots]");
  if (!dots) return;
  dots.innerHTML = days.map((d) => `<span class="dot-day" data-kept="${d.kept}" title="${d.date.toDateString()}"></span>`).join("");
  const label = document.querySelector("[data-kept-count]");
  if (label) label.textContent = kept ? `${kept} ${kept === 1 ? "night" : "nights"} kept` : "No nights kept yet";
}

function paint() {
  const all = entries();
  shown = visible(all);
  const host = document.querySelector("[data-list]");
  const empty = document.querySelector("[data-empty]");

  document.querySelector("[data-total]").textContent = String(all.length);
  document.querySelector("[data-empty-state]").hidden = all.length > 0;
  document.querySelector("[data-list-wrap]").hidden = all.length === 0;
  empty.hidden = shown.length > 0;

  paintSearchCount(all.length, shown.length);

  host.innerHTML = shown.map((entry, at) => entryHtml(entry, at)).join("");

  if (!shown.length && all.length) {
    empty.innerHTML = `<p class="note">${
      query ? `Nothing matches “${esc(query)}”.` : "Nothing in this filter yet."
    } <button class="quiet" type="button" data-reset>Show everything</button></p>`;
    empty.querySelector("[data-reset]").addEventListener("click", () => {
      filter = "all";
      query = "";
      const search = document.querySelector("[data-search]");
      if (search) search.value = "";
      const clear = document.querySelector("[data-search-clear]");
      if (clear) clear.hidden = true;
      document.querySelector("[data-filters]").querySelectorAll("[data-filter]").forEach((x) => x.setAttribute("aria-pressed", String(x.getAttribute("data-filter") === "all")));
      paint();
    });
  }

  paintRecord();
}
