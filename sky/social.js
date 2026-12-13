/* The community sky and notes — still one browser, still no server.

   Both live inside the same local profile as the sky (state.social), so
   "delete everything on this device" takes them with it, and your name and
   handle are always the ones the sky already knows. */

import { KEY } from "./app.js?v=20261212T185707";

/* ---------------- state ---------------- */

export function state() {
  let raw = null;
  try {
    raw = JSON.parse(localStorage.getItem(KEY) || "null");
  } catch {
    raw = null;
  }
  if (!raw || raw.version !== 2) {
    raw = { version: 2, profile: null, stars: [], focused: null, kept: [], seeded: false };
  }
  if (!raw.social) raw.social = { seeded: false, posts: [], threads: [] };
  return raw;
}

/* Community writes need to know when the browser is full, so they don't
   silently drop a post the person just wrote. */
export function persist(next) {
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    throw new Error("storage-full");
  }
  return next;
}

function uid(prefix) {
  return prefix + "-" + Math.random().toString(36).slice(2, 9) + Date.now().toString(36).slice(-3);
}

/* ---------------- who am I ---------------- */

export function ensureMe(next) {
  if (!next.profile) return null;
  if (!next.profile.id) {
    next.profile.id = uid("me");
    persist(next);
  }
  return me(next);
}

export function me(next) {
  if (!next.profile) return null;
  const name = next.profile.name;
  return { id: next.profile.id, name, handle: handleFor(next.profile) };
}

export function handleFor(profile) {
  const base = String(profile.name || "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "")
    .slice(0, 18);
  return "@" + (base || "stargazer");
}

/* ---------------- the community sky ---------------- */

const NADIA = { id: "smp-nadia", name: "Nadia R.", handle: "@nadia" };
const TOMAS = { id: "smp-tomas", name: "Tomas", handle: "@tomas" };
const INES = { id: "smp-ines", name: "Inés", handle: "@ines" };

export function seed(next) {
  if (next.social.seeded) return next;
  const day = 86400000;
  next.social.posts = [
    {
      id: "smp-post1",
      author: NADIA,
      text:
        "Tonight I'm hanging: I want to actually listen in hard conversations instead of rehearsing my reply while they talk.",
      image: null,
      createdAt: Date.now() - day * 1.4,
      glows: [TOMAS.id, INES.id],
      comments: [
        {
          id: "smp-c1",
          author: INES,
          text: "The rehearsing is the tell, isn't it. I catch myself doing it in the car after.",
          createdAt: Date.now() - day,
        },
      ],
      sample: true,
    },
    {
      id: "smp-post2",
      author: TOMAS,
      text: "I keep reaching for my phone in the first quiet minute of the morning. This week I'm leaving that minute empty.",
      image: null,
      createdAt: Date.now() - day * 2.6,
      glows: [NADIA.id],
      comments: [
        {
          id: "smp-c2",
          author: NADIA,
          text: "Empty is harder than it sounds. Glowing this one.",
          createdAt: Date.now() - day * 2,
        },
      ],
      sample: true,
    },
    {
      id: "smp-post3",
      author: INES,
      text: "Told my sister the truth about the job before I'd dressed it up. It landed better plain.",
      image: null,
      createdAt: Date.now() - day * 4.1,
      glows: [NADIA.id, TOMAS.id],
      comments: [],
      sample: true,
    },
  ];
  next.social.seeded = true;
  return persist(next);
}

export function addPost(text, image) {
  const next = seed(state());
  const author = ensureMe(next);
  const body = String(text || "").trim();
  if (!author || !body) return { error: "empty" };
  const post = {
    id: uid("post"),
    author,
    text: body.slice(0, 800),
    image: image || null,
    createdAt: Date.now(),
    glows: [],
    comments: [],
  };
  next.social.posts.unshift(post);
  try {
    persist(next);
  } catch (error) {
    return { error: error.message };
  }
  return { post };
}

export function toggleGlow(postId) {
  const next = state();
  const author = ensureMe(next);
  if (!author) return { needsProfile: true };
  const post = next.social.posts.find((p) => p.id === postId);
  if (!post) return {};
  const at = post.glows.indexOf(author.id);
  if (at >= 0) post.glows.splice(at, 1);
  else post.glows.push(author.id);
  persist(next);
  return { glows: post.glows, mine: at < 0 };
}

export function addComment(postId, text) {
  const next = state();
  const author = ensureMe(next);
  const body = String(text || "").trim();
  if (!author) return { needsProfile: true };
  const post = next.social.posts.find((p) => p.id === postId);
  if (!post || !body) return {};
  post.comments.push({
    id: uid("cmt"),
    author,
    text: body.slice(0, 400),
    createdAt: Date.now(),
  });
  persist(next);
  return { comments: post.comments };
}

export function removePost(postId) {
  const next = state();
  const author = ensureMe(next);
  if (!author) return;
  next.social.posts = next.social.posts.filter((p) => !(p.id === postId && p.author.id === author.id));
  persist(next);
}

/* ---------------- notes ---------------- */

export function people(next) {
  const map = new Map();
  next.social.posts.forEach((p) => map.set(p.author.id, p.author));
  next.social.threads.forEach((t) => {
    map.set(t.a.id, t.a);
    map.set(t.b.id, t.b);
  });
  return map;
}

function findThread(next, meId, otherId) {
  return next.social.threads.find(
    (t) => (t.a.id === meId && t.b.id === otherId) || (t.b.id === meId && t.a.id === otherId)
  );
}

export function openThread(other) {
  const next = state();
  const author = ensureMe(next);
  if (!author || !other || other.id === author.id) return null;
  let thread = findThread(next, author.id, other.id);
  if (!thread) {
    thread = {
      id: uid("thr"),
      a: author,
      b: { id: other.id, name: other.name, handle: other.handle },
      messages: [],
      updatedAt: Date.now(),
    };
    next.social.threads.unshift(thread);
    persist(next);
  }
  return thread;
}

export function sendNote(threadId, text) {
  const next = state();
  const author = ensureMe(next);
  const body = String(text || "").trim();
  if (!author) return { needsProfile: true };
  if (!body) return {};
  const thread = next.social.threads.find((t) => t.id === threadId);
  if (!thread) return {};
  thread.messages.push({ id: uid("msg"), from: author.id, text: body.slice(0, 1200), createdAt: Date.now() });
  thread.updatedAt = Date.now();
  next.social.threads.sort((x, y) => y.updatedAt - x.updatedAt);
  persist(next);
  return { thread };
}

export function myThreads(next, meId) {
  return next.social.threads
    .filter((t) => t.a.id === meId || t.b.id === meId)
    .sort((x, y) => y.updatedAt - x.updatedAt);
}

export function otherSide(thread, meId) {
  return thread.a.id === meId ? thread.b : thread.a;
}

/* ---------------- helpers ---------------- */

export function timeAgo(ts) {
  const diff = Math.max(0, Date.now() - ts);
  const mins = Math.round(diff / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return mins + "m ago";
  const hours = Math.round(mins / 60);
  if (hours < 24) return hours + "h ago";
  const days = Math.round(hours / 24);
  if (days < 7) return days + "d ago";
  return new Date(ts).toLocaleDateString(undefined, { month: "short", day: "numeric" });
}

export function initial(name) {
  return (String(name || "?").trim()[0] || "?").toUpperCase();
}

/* Shrink an uploaded image so a whole sky still fits in on-device storage. */
/* A phone photo can be 48 million pixels, which is more than a canvas will
   take in one go — the old code drew the full photo into the canvas, and on a
   real phone that either failed outright or ran out of memory, so the image
   never appeared. Now the phone's own decoder is asked to shrink the photo
   first (createImageBitmap with a resize), the canvas only does the last step
   at a small size, and anything that cannot be read comes back as a "type"
   error the page can explain instead of hanging.

   The type check is deliberately loose: iPhones hand over HEIC, and some
   browsers report no type at all. If the decoder can open it, it is a photo. */
const MAX_SIDE = 900;
const MAX_FILE = 12 * 1024 * 1024;

function encode(source, width, height) {
  const scale = Math.min(1, MAX_SIDE / Math.max(width, height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(width * scale));
  canvas.height = Math.max(1, Math.round(height * scale));
  let data = null;
  try {
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;
    ctx.drawImage(source, 0, 0, canvas.width, canvas.height);
    let quality = 0.7;
    data = canvas.toDataURL("image/jpeg", quality);
    while (data.length > 380000 && quality > 0.4) {
      quality -= 0.1;
      data = canvas.toDataURL("image/jpeg", quality);
    }
  } catch {
    return null;
  }
  if (!data || data.length < 200 || data.length > 600000) return null;
  return data;
}

export function compressImage(file) {
  return new Promise((resolve, reject) => {
    const type = String(file.type || "").toLowerCase();
    if (type && !type.startsWith("image/")) {
      reject(new Error("type"));
      return;
    }
    if (file.size > MAX_FILE) {
      reject(new Error("heavy"));
      return;
    }

    const url = URL.createObjectURL(file);
    const done = () => {
      try {
        URL.revokeObjectURL(url);
      } catch {
        /* already gone */
      }
    };

    const shrinkFirst = async () => {
      if (typeof createImageBitmap !== "function") return null;
      let bitmap = null;
      try {
        bitmap = await createImageBitmap(file, { resizeWidth: MAX_SIDE, resizeQuality: "high" });
      } catch {
        try {
          bitmap = await createImageBitmap(file);
        } catch {
          return null;
        }
      }
      try {
        return encode(bitmap, bitmap.width, bitmap.height);
      } finally {
        if (bitmap && bitmap.close) bitmap.close();
      }
    };

    (async () => {
      const quick = await shrinkFirst();
      if (quick) {
        done();
        resolve(quick);
        return;
      }

      const img = new Image();
      img.onload = () => {
        const data = encode(img, img.naturalWidth || img.width, img.naturalHeight || img.height);
        done();
        if (data) resolve(data);
        else reject(new Error("type"));
      };
      img.onerror = () => {
        done();
        reject(new Error("type"));
      };
      img.src = url;
    })();
  });
}
