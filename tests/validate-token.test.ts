import assert from "node:assert/strict";
import { test } from "node:test";
import { validate } from "../src/lib/validate-token.ts";

const valid = { name: "Marigold", symbol: "MARI", image: "", metadata: "" };

test("accepts a name and symbol with optional fields empty", () => {
  assert.equal(validate(valid), null);
});

test("rejects blank required fields", () => {
  assert.equal(validate({ ...valid, name: "  " }), "Name is required");
  assert.equal(validate({ ...valid, symbol: "" }), "Symbol is required");
});

test("rejects values over the length limits", () => {
  assert.match(validate({ ...valid, name: "a".repeat(33) })!, /32 characters/);
  assert.match(validate({ ...valid, symbol: "A".repeat(11) })!, /10 characters/);
  const url = `https://example.com/${"a".repeat(200)}`;
  assert.match(validate({ ...valid, image: url })!, /200 characters/);
  assert.match(validate({ ...valid, metadata: url })!, /200 characters/);
});

test("rejects URLs that are not http(s)", () => {
  assert.match(validate({ ...valid, image: "javascript:alert(1)" })!, /http/);
  assert.match(validate({ ...valid, metadata: "not a url" })!, /http/);
});
