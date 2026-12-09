import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { run } from "./index.mjs";
test("behavior 1", async () =>
  assert.deepEqual(
    await run({
      text: '{"user":{"id":1},"ok":true}\n{"ok":false}\n',
      where: { path: ["ok"], equals: true },
      select: { id: ["user", "id"] },
    }),
    [{ id: 1 }],
  ));
test("behavior 2", async () =>
  assert.deepEqual(await run({ text: '\n{"a":null}', select: { v: ["x"] } }), [
    { v: null },
  ]));
test("behavior 3", async () =>
  assert.deepEqual(await run({ text: "1\n2" }), [1, 2]));
test("invalid input 1", async () =>
  assert.rejects(async () => run({ text: "{}\noops" })));
test("invalid input 2", async () =>
  assert.rejects(async () => run({ text: "{}", select: { x: "a" } })));
test("CLI uses stdin and returns JSON", () => {
  const r = spawnSync(process.execPath, ["cli.mjs"], {
    input:
      '{"text":"{\\"user\\":{\\"id\\":1},\\"ok\\":true}\\n{\\"ok\\":false}\\n","where":{"path":["ok"],"equals":true},"select":{"id":["user","id"]}}',
    encoding: "utf8",
  });
  assert.equal(r.status, 0, r.stderr);
  assert.deepEqual(JSON.parse(r.stdout), [{ id: 1 }]);
});
test("CLI rejects malformed JSON", () => {
  const r = spawnSync(process.execPath, ["cli.mjs"], {
    input: "{",
    encoding: "utf8",
  });
  assert.equal(r.status, 1);
  assert.ok(r.stderr.length > 0);
});

test("library preserves the caller input", async () => {
  const input = JSON.parse(
    '{"text":"{\\"user\\":{\\"id\\":1},\\"ok\\":true}\\n{\\"ok\\":false}\\n","where":{"path":["ok"],"equals":true},"select":{"id":["user","id"]}}',
  );
  const copy = structuredClone(input);
  await run(input);
  assert.deepEqual(input, copy);
});
test("CLI accepts a JSON file path", () => {
  const r = spawnSync(process.execPath, ["cli.mjs", "example.json"], {
    encoding: "utf8",
  });
  assert.equal(r.status, 0, r.stderr);
  assert.doesNotThrow(() => JSON.parse(r.stdout));
});
test("CLI reports unreadable input files", () => {
  const r = spawnSync(
    process.execPath,
    ["cli.mjs", "__missing_input_file__.json"],
    { encoding: "utf8" },
  );
  assert.equal(r.status, 1);
  assert.equal(r.stdout, "");
  assert.ok(r.stderr.length > 0);
});

test("missing fields do not equal explicit null", () =>
  assert.deepEqual(
    run({ text: '{}\n{"x":null}', where: { path: ["x"], equals: null } }),
    [{ x: null }],
  ));
