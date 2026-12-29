import test from "node:test";
import assert from "node:assert/strict";
import { EXERCISES, BREATHS } from "../sky/content.js";
import { renderGuideArtwork, GUIDE_MOTIFS } from "../sky/guide-art.js";

test("every guided practice has a purpose-built visual motif", () => {
  for (const exercise of EXERCISES) {
    const markup = renderGuideArtwork(exercise.id, exercise.guided?.length || exercise.steps.length);
    assert.match(markup, new RegExp(`data-guide-id="${exercise.id}"`), exercise.id);
    assert.match(markup, /class="guide-art-stage"/, exercise.id);
    assert.ok(GUIDE_MOTIFS[exercise.id], `missing motif for ${exercise.id}`);
  }
});

test("every breathing practice has one stage per spoken phase", () => {
  for (const [id, spec] of Object.entries(BREATHS)) {
    const markup = renderGuideArtwork(id, spec.phases.length);
    const stages = (markup.match(/class="guide-art-stage"/g) || []).length;
    assert.equal(stages, spec.phases.length, id);
  }
});

test("guided artwork is clean vector composition, not a reused film or planetary backdrop", () => {
  for (const exercise of EXERCISES) {
    const markup = renderGuideArtwork(exercise.id, exercise.guided?.length || exercise.steps.length);
    assert.match(markup, /^<svg/, exercise.id);
    assert.doesNotMatch(markup, /<video|<image|data-pv-sky|planet|person|human-body/i, exercise.id);
    assert.match(markup, /viewBox="0 0 480 360"/, exercise.id);
  }
});

test("all practice motifs are distinct and all stages stay within the same visual system", () => {
  const ids = EXERCISES.map((exercise) => exercise.id);
  const motifs = ids.map((id) => GUIDE_MOTIFS[id]);
  assert.equal(new Set(motifs).size, ids.length);
  for (const id of ids) {
    const markup = renderGuideArtwork(id, 5);
    assert.match(markup, /guide-art-stage/);
    assert.match(markup, /guide-art-active|guide-art-flow/);
    assert.match(markup, /guide-art-glow/);
  }
});
