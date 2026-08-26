import test from "node:test";
import assert from "node:assert/strict";
import { extractYouTubeVideoId } from "../src/youtube.js";

test("extracts watch URL", () => {
  assert.equal(extractYouTubeVideoId("https://www.youtube.com/watch?v=abc123XYZ_-"), "abc123XYZ_-");
});

test("extracts youtu.be URL", () => {
  assert.equal(extractYouTubeVideoId("https://youtu.be/abc123XYZ_-?si=test"), "abc123XYZ_-");
});

test("extracts shorts and embed URLs", () => {
  assert.equal(extractYouTubeVideoId("https://www.youtube.com/shorts/abc123XYZ_-"), "abc123XYZ_-");
  assert.equal(extractYouTubeVideoId("https://www.youtube.com/embed/abc123XYZ_-"), "abc123XYZ_-");
});

test("rejects lookalike domains and invalid URLs", () => {
  assert.equal(extractYouTubeVideoId("https://notyoutube.com/watch?v=abc"), null);
  assert.equal(extractYouTubeVideoId("not-a-url"), null);
});
