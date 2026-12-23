import assert from "node:assert/strict";
import test from "node:test";
import { inventoryAccess } from "../src/lib/inventory-access.ts";

const all = { canManageMembers: true, canEditInventory: true };
const none = { canManageMembers: false, canEditInventory: false };

test("the owner can do everything, an outsider nothing", () => {
  assert.ok(Object.values(inventoryAccess(true)).every(Boolean));
  assert.ok(Object.values(inventoryAccess(false)).every((allowed) => !allowed));
});

test("an editor changes items, and the rest only when it is switched on", () => {
  assert.deepEqual(inventoryAccess(false, { role: "EDITOR", ...none }), {
    isOwner: false,
    canView: true,
    canEditItems: true,
    ...none,
  });
  assert.deepEqual(inventoryAccess(false, { role: "EDITOR", ...all }), {
    isOwner: false,
    canView: true,
    canEditItems: true,
    ...all,
  });
});

test("a viewer only looks, even with leftover permissions", () => {
  assert.deepEqual(inventoryAccess(false, { role: "VIEWER", ...all }), {
    isOwner: false,
    canView: true,
    canEditItems: false,
    ...none,
  });
});
