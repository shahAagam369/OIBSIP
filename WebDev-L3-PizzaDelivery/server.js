import express from "express";
import helmet from "helmet";
import cookieParser from "cookie-parser";
import { rateLimit } from "express-rate-limit";
import { MongoClient } from "mongodb";
import argon2 from "argon2";
import jwt from "jsonwebtoken";
import nodemailer from "nodemailer";
import cron from "node-cron";
import Razorpay from "razorpay";
import {
  randomBytes,
  createHash,
  createHmac,
  timingSafeEqual,
} from "node:crypto";
import { appendFileSync } from "node:fs";
import { ingredients, quote, stages } from "./menu.js";
const env = process.env,
  local = env.LOCAL_TEST === "1";
const origin = env.ORIGIN || "http://127.0.0.1:3100";
const token = () => randomBytes(32).toString("hex");
const hash = (s) => createHash("sha256").update(s).digest("hex");
const secret = env.JWT_SECRET,
  admin = env.ADMIN_EMAIL?.toLowerCase();
if (
  !secret ||
  secret.length < 32 ||
  !admin ||
  !(env.ADMIN_PASSWORD?.length >= 12)
)
  throw Error("Configure JWT_SECRET and admin credentials");
if (local && !origin.startsWith("http://127.0.0.1:"))
  throw Error("Local simulation requires loopback");
if (
  !local &&
  (!env.RAZORPAY_KEY_ID?.startsWith("rzp_test_") ||
    !env.RAZORPAY_KEY_SECRET ||
    !env.SMTP_URL ||
    !env.MAIL_FROM)
)
  throw Error("Configure Razorpay test keys and SMTP");
const gateway = local
  ? null
  : new Razorpay({
      key_id: env.RAZORPAY_KEY_ID,
      key_secret: env.RAZORPAY_KEY_SECRET,
    });
const mailer = local ? null : nodemailer.createTransport(env.SMTP_URL);
async function send(to, subject, text) {
  if (local)
    return appendFileSync(
      ".mail",
      JSON.stringify({ to, subject, text }) + "\n",
      { mode: 0o600 },
    );
  await mailer.sendMail({ from: env.MAIL_FROM, to, subject, text });
}
const client = new MongoClient(env.MONGO_URI);
await client.connect();
const db = client.db(),
  users = db.collection("users"),
  stock = db.collection("stock"),
  orders = db.collection("orders");
for (const item of ingredients)
  await stock.updateOne(
    { _id: item },
    {
      $setOnInsert: {
        count: 40,
        held: 0,
        threshold: Number(env.LOW_STOCK || 20),
        alerted: false,
      },
    },
    { upsert: true },
  );
await users.updateOne(
  { _id: admin },
  {
    $set: {
      role: "admin",
      verified: true,
      password: await argon2.hash(env.ADMIN_PASSWORD),
      sid: null,
    },
  },
  { upsert: true },
);
const app = express();
const fail = (message) => {
  throw Object.assign(Error(message), { public: true });
};
const requireValue = (v, m = "Invalid request") => {
  if (!v) fail(m);
};
const cookie = {
  httpOnly: true,
  sameSite: "strict",
  secure: origin.startsWith("https://"),
  path: "/",
};
app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        "upgrade-insecure-requests": null,
        "script-src": ["'self'", "https://checkout.razorpay.com"],
        "frame-src": ["https://*.razorpay.com"],
        "connect-src": ["'self'", "https://*.razorpay.com"],
      },
    },
  }),
  express.json({ limit: "12kb" }),
  cookieParser(),
);
app.use("/api", async (req, res, next) => {
  res.set("Cache-Control", "no-store");
  if (req.method === "POST" && req.get("Origin") !== origin)
    return res.sendStatus(403);
  let auth;
  try {
    auth = jwt.verify(req.cookies.pie, secret, { algorithms: ["HS256"] });
  } catch {}
  if (auth)
    req.user = await users.findOne({
      _id: auth.sub,
      sid: auth.jti,
      verified: true,
    });
  next();
});
app.post(
  "/api/account",
  rateLimit({ windowMs: 60000, limit: 25 }),
  async (req, res) => {
    const { action, password, code } = req.body;
    const email = String(req.body.email || "")
      .trim()
      .toLowerCase();
    if (action === "logout") {
      if (req.user)
        await users.updateOne(
          { _id: req.user._id, sid: req.user.sid },
          { $set: { sid: null } },
        );
      return res.clearCookie("pie", cookie).json({});
    }
    if (["verify", "reset"].includes(action)) {
      requireValue(typeof code === "string" && code.length === 64);
      const update =
        action === "verify"
          ? { verified: true }
          : { password: await passwordHash(password), sid: null };
      const result = await users.updateOne(
        {
          link: hash(code),
          purpose: action,
          until: { $gt: Date.now() },
          role: "customer",
        },
        { $set: update, $unset: { link: "", purpose: "", until: "" } },
      );
      requireValue(result.modifiedCount, "Link invalid or expired");
      return res.json({ message: "Done. Sign in to continue." });
    }
    requireValue(
      email.length <= 200 &&
        /^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}$/.test(email),
      "Enter a valid email",
    );
    const user = await users.findOne({ _id: email });
    if (action === "register" || action === "forgot") {
      const purpose = action === "register" ? "verify" : "reset";
      const key = token(),
        link = { link: hash(key), until: Date.now() + 1800000, purpose };
      if (action === "register") {
        requireValue(!user, "Already registered. Use resend or sign in.");
        await users.insertOne({
          _id: email,
          role: "customer",
          verified: false,
          password: await passwordHash(password),
          ...link,
        });
      } else if (user?.role === "customer") {
        link.purpose = user.verified ? "reset" : "verify";
        await users.updateOne({ _id: email }, { $set: link });
      }
      if (action === "register" || user?.role === "customer")
        await send(
          email,
          "Pie Club • " + link.purpose,
          origin + "/#" + link.purpose + "=" + key,
        );
      return res.json({
        message: "Check your email for a link. It expires in 30 minutes.",
      });
    }
    requireValue(
      ["login", "admin"].includes(action) &&
        typeof password === "string" &&
        password.length <= 128,
    );
    requireValue(
      user &&
        user.role === (action === "admin" ? "admin" : "customer") &&
        (await argon2.verify(user.password, password)),
      "Incorrect email or password",
    );
    requireValue(user.verified, "Verify your email first");
    const sid = token();
    await users.updateOne({ _id: email }, { $set: { sid } });
    res
      .cookie(
        "pie",
        jwt.sign({ sub: email, jti: sid }, secret, { expiresIn: "2h" }),
        { ...cookie, maxAge: 7200000 },
      )
      .json({});
  },
);
async function passwordHash(p) {
  requireValue(
    typeof p === "string" && p.length >= 10 && p.length <= 128,
    "Use 10–128 characters",
  );
  return argon2.hash(p);
}
app.get("/api/state", async (req, res) => {
  const u = req.user,
    isAdmin = u?.role === "admin";
  const inventory = await stock.find().toArray();
  const list = u
    ? await orders
        .find(
          { paid: true, ...(isAdmin ? {} : { owner: u._id }) },
          { projection: { payment: 0 } },
        )
        .sort({ created: -1 })
        .toArray()
    : [];
  res.json({
    role: u?.role,
    local,
    orders: list,
    stock: Object.fromEntries(
      inventory.map((s) => [s._id, isAdmin ? s : { count: s.count - s.held }]),
    ),
  });
});
app.post("/api/manage", async (req, res) => {
  requireValue(req.user?.role === "admin", "Admin only");
  const { id, count, threshold, stage } = req.body;
  if (ingredients.includes(id)) {
    requireValue(
      [count, threshold].every(
        (n) => Number.isInteger(n) && n >= 0 && n <= 10000,
      ),
    );
    const result = await stock.updateOne(
      { _id: id, held: { $lte: count } },
      { $set: { count, threshold, alerted: false } },
    );
    requireValue(result.matchedCount, "Some stock is reserved");
  } else {
    requireValue(typeof id === "string" && [1, 2].includes(stage));
    const result = await orders.updateOne(
      { _id: id, paid: true, stage: stage - 1 },
      { $set: { stage } },
    );
    requireValue(result.modifiedCount, "Refresh the queue");
  }
  res.json({});
});
const transact = (fn) =>
  client.withSession((session) => session.withTransaction(() => fn(session)));
app.post(
  "/api/start",
  rateLimit({ windowMs: 60000, limit: 12 }),
  async (req, res) => {
    requireValue(req.user?.role === "customer", "Please sign in");
    const { items, address } = req.body;
    requireValue(
      typeof address === "string" &&
        address.trim().length >= 8 &&
        address.length <= 240,
      "Enter a delivery address",
    );
    let amount;
    try {
      amount = quote(items) * 100;
    } catch {
      fail("Invalid pizza");
    }
    const id = token().slice(0, 16);
    const payment = local
      ? id
      : (await gateway.orders.create({ amount, currency: "INR", receipt: id }))
          .id;
    await transact(async (session) => {
      for (const item of items) {
        const r = await stock.updateOne(
          { _id: item, $expr: { $gt: ["$count", "$held"] } },
          { $inc: { held: 1 } },
          { session },
        );
        requireValue(r.modifiedCount, item + " is sold out");
      }
      await orders.insertOne(
        {
          _id: id,
          owner: req.user._id,
          created: Date.now(),
          amount,
          items,
          address,
          payment,
          paid: false,
          stage: 0,
        },
        { session },
      );
    });
    res.json({ id, payment, amount, key: env.RAZORPAY_KEY_ID, local });
  },
);
app.post("/api/confirm", async (req, res) => {
  const { id, razorpay_payment_id: pid, razorpay_signature: sig } = req.body;
  requireValue(req.user?.role === "customer" && typeof id === "string");
  const order = await orders.findOne({ _id: id, owner: req.user._id });
  requireValue(order, "Reservation expired");
  if (order.paid) return res.json({});
  if (!local) {
    requireValue(
      typeof sig === "string" &&
        /^[a-f0-9]{64}$/.test(sig) &&
        typeof pid === "string",
    );
    const expected = createHmac("sha256", env.RAZORPAY_KEY_SECRET)
      .update(order.payment + "|" + pid)
      .digest();
    requireValue(
      timingSafeEqual(expected, Buffer.from(sig, "hex")),
      "Payment not verified",
    );
    const p = await gateway.payments.fetch(pid);
    requireValue(
      p.status === "captured" &&
        p.order_id === order.payment &&
        Number(p.amount) === order.amount &&
        p.currency === "INR",
      "Payment not captured",
    );
  }
  await finish(order, true);
  res.json({});
});
async function finish(order, paid) {
  await transact(async (session) => {
    const q = { _id: order._id, paid: false };
    const r = paid
      ? await orders.updateOne(q, { $set: { paid: true } }, { session })
      : await orders.deleteOne(q, { session });
    if (!(r.modifiedCount || r.deletedCount)) return;
    for (const item of order.items)
      await stock.updateOne(
        { _id: item },
        { $inc: { held: -1, count: paid ? -1 : 0 } },
        { session },
      );
  });
}
async function maintenance() {
  for await (const o of orders.find({
    paid: false,
    created: { $lt: Date.now() - 900000 },
  })) {
    const captured =
      !local &&
      (await gateway.orders.fetchPayments(o.payment)).items.some(
        (p) =>
          p.status === "captured" &&
          Number(p.amount) === o.amount &&
          p.currency === "INR",
      );
    await finish(o, captured);
  }
  for await (const s of stock.find({
    alerted: false,
    $expr: { $lt: ["$count", "$threshold"] },
  })) {
    await send(
      admin,
      "Low stock: " + s._id,
      s.count + " left. Threshold: " + s.threshold,
    );
    await stock.updateOne(
      { _id: s._id, count: s.count, threshold: s.threshold },
      { $set: { alerted: true } },
    );
  }
}
cron.schedule(
  local ? "*/5 * * * * *" : "* * * * *",
  () => maintenance().catch(() => console.error("Inventory job failed")),
  { noOverlap: true },
);
app.use(express.static("dist"));
app.use((e, req, res, next) =>
  res
    .status(e.public ? 400 : 500)
    .json({
      error: e.public ? e.message : "Service unavailable. Please retry.",
    }),
);
app.listen(Number(env.PORT || 3100), local ? "127.0.0.1" : "0.0.0.0", () =>
  console.log("Pie Club ready"),
);
