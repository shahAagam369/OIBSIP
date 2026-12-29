import { existsSync } from "node:fs";
const start = existsSync(".mail") ? readFileSync(".mail", "utf8").length : 0;
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { randomBytes } from "node:crypto";
import { menu } from "./menu.js";
assert.equal(process.env.LOCAL_TEST, "1");
const origin = "http://127.0.0.1:3100";
let cookie = "";
async function api(path, data, expected = 200) {
  const r = await fetch(origin + "/api/" + path, {
    headers: { origin, cookie, "Content-Type": "application/json" },
    method: data ? "POST" : "GET",
    body: JSON.stringify(data),
  });
  const body = await r.json();
  assert.equal(r.status, expected, body.error);
  if (r.headers.has("set-cookie"))
    cookie = r.headers.get("set-cookie").split(";")[0];
  return body;
}
const email = randomBytes(8).toString("hex") + "@example.com",
  password = "Demo" + randomBytes(12).toString("hex");
const code = () =>
  JSON.parse(
    readFileSync(".mail", "utf8")
      .trim()
      .split("\n")
      .filter((x) => x.includes(email))
      .at(-1),
  )
    .text.split("=")
    .at(-1);
await api("account", { action: "register", email, password });
await api("account", { action: "login", email, password }, 400);
await api("account", { action: "verify", code: code() });
await api("account", { action: "forgot", email });
await api("account", {
  action: "reset",
  code: code(),
  password: password + "1",
});
await api("account", { action: "login", email, password: password + "1" });
let customer = cookie;
const items = menu[0].items,
  before = (await api("state")).stock.Classic.count;
await api("manage", { id: "Classic", count: 3, threshold: 5 }, 400);
const { id } = await api("start", { items, address: "Example Street 15" });
await api("confirm", { id });
await api("confirm", { id });
assert.equal((await api("state")).stock.Classic.count, before - 1);
cookie = "";
await api("account", {
  action: "admin",
  email: process.env.ADMIN_EMAIL,
  password: process.env.ADMIN_PASSWORD,
});
await api("manage", { id, stage: 1 });
await api("manage", { id, stage: 2 });
await api("manage", { id: "Classic", count: 3, threshold: 5 });
cookie = customer;
assert.equal((await api("state")).orders.find((o) => o._id === id).stage, 2);
await new Promise((r) => setTimeout(r, 6500));
assert.match(readFileSync(".mail", "utf8").slice(start), /Low stock: Classic/);
console.log("PASS");
