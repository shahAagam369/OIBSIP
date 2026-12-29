import React, { useState, useEffect } from "react";
import { createRoot } from "react-dom/client";
import { choices, groups, menu, describe, quote, stages } from "./menu";
import { simulate } from "./demo";
import "./style.css";
const demo = import.meta.env.VITE_DEMO === "1";
async function api(route, data) {
  if (demo) return simulate(route, data);
  const r = await fetch(
    "/api/" + route,
    data
      ? {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(data),
        }
      : {},
  );
  if (r.status === 429)
    throw Error("Too many attempts. Try again in a minute.");
  if (!r.headers.get("content-type")?.includes("application/json"))
    throw Error("Service offline");
  const body = await r.json();
  if (!r.ok) throw Error(body.error);
  return body;
}
const [action, code] = demo ? [] : location.hash.slice(1).split("=");
const titles = {
  register: "Create account",
  login: "Sign in",
  admin: "Kitchen login",
  forgot: "Reset or resend",
  reset: "Choose password",
  verify: "Verify email",
};
function App() {
  const [state, set] = useState({ stock: {}, orders: [] }),
    [page, go] = useState(
      ["verify", "reset"].includes(action) ? action : "menu",
    ),
    [items, pick] = useState(menu[0].items),
    [step, jump] = useState(0),
    [note, say] = useState(""),
    [busy, wait] = useState(false),
    [address, write] = useState(demo ? "12, Sample Street" : ""),
    [pending, hold] = useState(null);
  const staff = state.role === "admin";
  const refresh = async () => set(await api("state"));
  useEffect(() => {
    const poll = () => refresh().catch((e) => say(e.message));
    poll();
    const t = setInterval(poll, 4000);
    return () => clearInterval(t);
  }, []);
  function show(p) {
    go(p);
    say("");
    window.scrollTo(0, 0);
  }
  async function run(fn) {
    if (busy) return;
    wait(true);
    say("");
    try {
      await fn();
      await refresh();
    } catch (e) {
      say(e.message);
    } finally {
      wait(false);
    }
  }
  const available = (x) => state.stock[x]?.count > 0;
  function build(p) {
    pick(p.items);
    jump(0);
    show("build");
  }
  function switchRole(role) {
    run(async () => {
      await api("account", { action: role });
      show("menu");
    });
  }
  function account(e) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    run(async () => {
      const r = await api("account", {
        action: page,
        ...Object.fromEntries(form),
        code,
      });
      if (code) history.replaceState(null, "", "/");
      show(
        ["login", "admin"].includes(page)
          ? page === "login" && address
            ? "review"
            : "menu"
          : "login",
      );
      say(r.message || "");
    });
  }
  async function finish(id, response = {}) {
    await api("confirm", { id, ...response });
    hold(null);
    show("orders");
  }
  async function checkout() {
    if (!state.role) return show("login");
    if (!state.local && !window.Razorpay)
      await new Promise((resolve, reject) => {
        const s = document.createElement("script");
        s.src = "https://checkout.razorpay.com/v1/checkout.js";
        s.onload = resolve;
        s.onerror = () => reject(Error("Checkout unavailable"));
        document.head.append(s);
      });
    const p = await api("start", { items, address });
    if (p.local) {
      hold(p);
      return;
    }
    const payment = new window.Razorpay({
      key: p.key,
      amount: p.amount,
      currency: "INR",
      order_id: p.payment,
      name: "Pie Club",
      handler: (r) => run(() => finish(p.id, r)),
      modal: {
        ondismiss: () =>
          say("Payment closed. Stock holds expire after 15 minutes."),
      },
    });
    payment.open();
  }
  const pizza = describe(items);
  const orders = (
    <>
      <h2>{staff ? "Kitchen queue" : "My orders"}</h2>
      {!state.orders.length && <p>No orders yet.</p>}
      {state.orders.map((o) => (
        <article className="ticket" key={o._id}>
          <small>
            #{o._id} · ₹{o.amount / 100}
          </small>
          <h3>{describe(o.items).name}</h3>
          <p>{o.items.join(" · ")}</p>
          <p>{o.address}</p>
          <div className="steps">
            {stages.map((s, i) => (
              <span className={i <= o.stage ? "on" : ""} key={s}>
                {s}
              </span>
            ))}
          </div>
          {staff && o.stage < 2 && (
            <button
              onClick={() =>
                run(() => api("manage", { id: o._id, stage: o.stage + 1 }))
              }
            >
              Move to {stages[o.stage + 1]}
            </button>
          )}
        </article>
      ))}
    </>
  );
  return (
    <>
      {demo && (
        <div className="banner">
          Interactive demo · Local sample orders only · No charges
        </div>
      )}
      <header>
        <button className="logo" onClick={() => show("menu")}>
          Pie Club<span>✳</span>
        </button>
        <nav>
          {!staff && (
            <>
              <button onClick={() => show("menu")}>Menu</button>
              <button onClick={() => show(state.role ? "orders" : "login")}>
                Orders
              </button>
            </>
          )}
          {demo ? (
            <button onClick={() => switchRole(staff ? "customer" : "admin")}>
              {staff ? "Customer view" : "Kitchen view"}
            </button>
          ) : state.role ? (
            <button onClick={() => switchRole("logout")}>Log out</button>
          ) : (
            <button onClick={() => show("login")}>Sign in</button>
          )}
        </nav>
      </header>
      {note && <div role="status">{note}</div>}
      <main aria-busy={busy}>
        {staff ? (
          <>
            <div className="staff">
              <div>{orders}</div>
              <div>
                <h2>Stock room</h2>
                <p>Units on hand / alert below</p>
                {groups.map((g, i) => (
                  <section key={g}>
                    <h3>{g}</h3>
                    {choices[i].map((id) => {
                      const x = state.stock[id];
                      return (
                        <form
                          className="stock"
                          key={id + x.count + ":" + x.threshold}
                          onSubmit={(e) => {
                            e.preventDefault();
                            const data = new FormData(e.currentTarget);
                            run(async () => {
                              await api("manage", {
                                id,
                                count: +data.get("count"),
                                threshold: +data.get("threshold"),
                              });
                              say(id + " saved");
                            });
                          }}
                        >
                          <strong>
                            {id}
                            {x.count < x.threshold ? " · Low" : ""}
                          </strong>
                          {["count", "threshold"].map((k) => (
                            <input
                              key={k}
                              name={k}
                              aria-label={id + " " + k}
                              type="number"
                              required
                              min="0"
                              max="10000"
                              defaultValue={x[k]}
                            />
                          ))}
                          <button>Save</button>
                        </form>
                      );
                    })}
                  </section>
                ))}
              </div>
            </div>
          </>
        ) : page === "menu" ? (
          <>
            <section className="hero">
              <div>
                <small>Ahmedabad · 10-inch pizzas</small>
                <h1>
                  Pick your
                  <br />
                  <em>pizza.</em>
                </h1>
                <button onClick={() => build(menu[0])}>Build your own ↗</button>
              </div>
              <img src="/pizza0.webp" alt="Margherita pizza with basil" />
              <b>
                FROM
                <br />
                ₹199
              </b>
            </section>
            <h2>House favourites</h2>
            <div className="grid">
              {menu.map((p) => (
                <article key={p.name}>
                  <img src={"/pizza" + p.image + ".webp"} alt={p.name} />
                  <h3>{p.name}</h3>
                  <p>{p.items.join(", ")}</p>
                  <button onClick={() => build(p)}>
                    Customise · ₹{quote(p.items)}
                  </button>
                </article>
              ))}
            </div>
          </>
        ) : page === "orders" ? (
          orders
        ) : page === "build" || page === "review" ? (
          <div className="builder">
            <div>
              <img
                src={"/pizza" + pizza.image + ".webp"}
                alt="Serving suggestion"
              />
              <small>Serving suggestion</small>
              <h2>{pizza.name}</h2>
              <p>{items.join(" · ")}</p>
            </div>
            <section>
              {page === "build" ? (
                <>
                  <small>Step {step + 1} / 4</small>
                  <h2>{groups[step]}</h2>
                  {choices[step].map((x, i) => (
                    <button
                      className={
                        "choice " + (items.includes(x) ? "active" : "")
                      }
                      key={x}
                      disabled={!available(x) && !items.includes(x)}
                      aria-pressed={items.includes(x)}
                      onClick={() => {
                        let next = [...items];
                        if (step === 3)
                          next = next.includes(x)
                            ? next.filter((y) => y !== x)
                            : [...next, x];
                        else next[step] = x;
                        pick(next);
                      }}
                    >
                      {items.includes(x) ? "✓ " : ""}
                      {x}
                      <span>
                        {available(x)
                          ? " +₹" + [20 * i, 0, 15 * i, 25][step]
                          : "Sold out"}
                      </span>
                    </button>
                  ))}
                  <div className="bar">
                    <button
                      className="link"
                      onClick={() => (step ? jump(step - 1) : show("menu"))}
                    >
                      Back
                    </button>
                    <button
                      disabled={
                        !items.slice(0, step + 1).every(available) ||
                        (step === 3 && !items.every(available))
                      }
                      onClick={() =>
                        step === 3 ? show("review") : jump(step + 1)
                      }
                    >
                      {step === 3 ? "Review" : "Next"} · ₹{quote(items)}
                    </button>
                  </div>
                </>
              ) : (
                <>
                  <h2>Order summary</h2>
                  <p>
                    1 × {pizza.name} · ₹{quote(items)}
                    <br />
                    Delivery included
                  </p>
                  <label>
                    {demo ? "Sample address" : "Delivery address"}
                    <input
                      maxLength={240}
                      value={address}
                      onChange={(e) => write(e.target.value)}
                    />
                  </label>
                  <p>Test checkout · No real payments</p>
                  {pending ? (
                    <button onClick={() => run(() => finish(pending.id))}>
                      Simulate success
                    </button>
                  ) : (
                    <div className="bar">
                      <button className="link" onClick={() => show("build")}>
                        Edit
                      </button>
                      <button disabled={busy} onClick={() => run(checkout)}>
                        {state.role
                          ? "Checkout · ₹" + quote(items)
                          : "Sign in to order"}
                      </button>
                    </div>
                  )}
                </>
              )}
            </section>
          </div>
        ) : (
          <form className="auth" key={page} onSubmit={account}>
            <h2>{titles[page]}</h2>
            {!["verify", "reset"].includes(page) && (
              <label>
                Email
                <input name="email" type="email" required />
              </label>
            )}
            {!["forgot", "verify"].includes(page) && (
              <label>
                Password
                <input
                  name="password"
                  type="password"
                  minLength={10}
                  maxLength={128}
                  required
                  placeholder="10 characters minimum"
                />
              </label>
            )}
            <button disabled={busy}>{titles[page]}</button>
            {page === "login" ? (
              <>
                <button
                  type="button"
                  className="link"
                  onClick={() => show("register")}
                >
                  Create account
                </button>
                <button
                  type="button"
                  className="link"
                  onClick={() => show("forgot")}
                >
                  Forgot password / resend verification
                </button>
              </>
            ) : (
              <button
                type="button"
                className="link"
                onClick={() => show("login")}
              >
                Back to sign in
              </button>
            )}
          </form>
        )}
      </main>
      <footer>
        Pie Club · Ahmedabad{" "}
        {!demo && !state.role && (
          <button className="link" onClick={() => show("admin")}>
            Staff login
          </button>
        )}
      </footer>
    </>
  );
}
createRoot(document.getElementById("root")).render(<App />);
