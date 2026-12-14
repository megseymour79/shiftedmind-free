import test from "node:test";
import assert from "node:assert/strict";
import { bindGuidedAutoPause } from "../sky/visibility.js";

function fakeDocument() {
  const listeners = new Map();
  return {
    hidden: false,
    addEventListener(type, fn) {
      if (!listeners.has(type)) listeners.set(type, new Set());
      listeners.get(type).add(fn);
    },
    removeEventListener(type, fn) {
      listeners.get(type)?.delete(fn);
    },
    emit(type) {
      for (const fn of listeners.get(type) || []) fn();
    },
    listenerCount(type) {
      return listeners.get(type)?.size || 0;
    },
  };
}

test("guided practice pauses when the document becomes hidden", () => {
  const doc = fakeDocument();
  let pauses = 0;
  bindGuidedAutoPause(doc, () => pauses++);
  doc.hidden = true;
  doc.emit("visibilitychange");
  assert.equal(pauses, 1);
});

test("returning to the app does not automatically resume a guided practice", () => {
  const doc = fakeDocument();
  let pauses = 0;
  bindGuidedAutoPause(doc, () => pauses++);
  doc.hidden = true;
  doc.emit("visibilitychange");
  doc.hidden = false;
  doc.emit("visibilitychange");
  assert.equal(pauses, 1);
});

test("pagehide also pauses a guided practice when the app is backgrounded or unloaded", () => {
  const doc = fakeDocument();
  const listeners = new Set();
  doc.defaultView = {
    addEventListener(type, fn) { if (type === "pagehide") listeners.add(fn); },
    removeEventListener(type, fn) { if (type === "pagehide") listeners.delete(fn); },
    emit(type) { if (type === "pagehide") for (const fn of listeners) fn(); },
  };
  let pauses = 0;
  bindGuidedAutoPause(doc, () => pauses++);
  doc.defaultView.emit("pagehide");
  assert.equal(pauses, 1);
});

test("the visibility binding can be removed cleanly", () => {
  const doc = fakeDocument();
  const dispose = bindGuidedAutoPause(doc, () => {});
  dispose();
  assert.equal(doc.listenerCount("visibilitychange"), 0);
  assert.equal(doc.listenerCount("pagehide"), 0);
});


test("pagehide is observed on the window that actually receives the browser lifecycle event", () => {
  const doc = fakeDocument();
  const windowListeners = new Map();
  doc.defaultView = {
    addEventListener(type, fn) {
      if (!windowListeners.has(type)) windowListeners.set(type, new Set());
      windowListeners.get(type).add(fn);
    },
    removeEventListener(type, fn) {
      windowListeners.get(type)?.delete(fn);
    },
    emit(type) {
      for (const fn of windowListeners.get(type) || []) fn();
    },
    listenerCount(type) {
      return windowListeners.get(type)?.size || 0;
    },
  };
  let pauses = 0;
  const dispose = bindGuidedAutoPause(doc, () => pauses++);
  doc.defaultView.emit("pagehide");
  assert.equal(pauses, 1);
  assert.equal(doc.listenerCount("pagehide"), 0);
  assert.equal(doc.defaultView.listenerCount("pagehide"), 1);
  dispose();
  assert.equal(doc.defaultView.listenerCount("pagehide"), 0);
});
