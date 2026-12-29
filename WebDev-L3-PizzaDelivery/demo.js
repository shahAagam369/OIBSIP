import { ingredients, quote } from "./menu";
const key = "pc-v1";
export function simulate(route, data) {
  const store = JSON.parse(localStorage.getItem(key) || "null") || {
    role: "customer",
    local: true,
    stock: Object.fromEntries(
      ingredients.map((i) => [i, { count: 40, threshold: 20 }]),
    ),
    orders: [],
  };
  let result = {};
  if (route === "state") return store;
  if (route === "account") store.role = data.action;
  if (route === "start") {
    const { items, address } = data;
    if (address.trim().length < 8) throw Error("Enter a sample address");
    store.cart = {
      _id: crypto.randomUUID().slice(0, 8),
      items,
      address,
      stage: 0,
      amount: quote(items) * 100,
    };
    result = { local: true, id: store.cart._id };
  }
  if (route === "confirm" && store.cart) {
    if (store.cart.items.some((i) => !store.stock[i].count))
      throw Error("Sold out");
    store.cart.items.forEach((i) => store.stock[i].count--);
    store.orders.unshift(store.cart);
    delete store.cart;
  }
  if (route === "manage") {
    if (store.stock[data.id]) store.stock[data.id] = data;
    else store.orders.find((o) => o._id === data.id).stage = data.stage;
  }
  localStorage.setItem(key, JSON.stringify(store));
  return result;
}
