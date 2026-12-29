export const groups = ["Base", "Sauce", "Cheese", "Vegetables"];
export const choices = [
  ["Classic", "Thin crust", "Whole wheat", "Pan", "Cheese burst"],
  ["Tomato", "Garlic cream", "Tandoori", "Pesto", "Arrabbiata"],
  ["Mozzarella", "Cheddar", "Paneer"],
  [
    "Basil",
    "Mushroom",
    "Onion",
    "Capsicum",
    "Olive",
    "Corn",
    "Jalapeño",
    "Tomato slices",
  ],
];
export const ingredients = choices.flat();
export const stages = ["Order received", "In kitchen", "Sent to delivery"];
export const menu = [
  ["The Margherita", 0, 0, 0, 0, 7],
  ["Garlic Shroom", 1, 1, 0, 1],
  ["Tandoori Club", 3, 2, 2, 2, 3],
  ["Firecracker", 2, 4, 1, 4, 5, 6],
].map(([name, a, b, c, ...veg], image) => ({
  name,
  image,
  items: [
    choices[0][a],
    choices[1][b],
    choices[2][c],
    ...veg.map((i) => choices[3][i]),
  ],
}));
export function quote(items) {
  if (
    !Array.isArray(items) ||
    items.length < 3 ||
    items.length > 11 ||
    new Set(items).size !== items.length ||
    !items.every((x, i) => choices[Math.min(i, 3)].includes(x))
  )
    throw Error("Check your ingredients");
  return (
    199 +
    choices[0].indexOf(items[0]) * 20 +
    choices[2].indexOf(items[2]) * 15 +
    (items.length - 3) * 25
  );
}
export function describe(items) {
  return (
    menu.find((p) => p.items.join() === items.join()) || {
      name: "Your custom pizza",
      image: choices[1].indexOf(items[1]) % 4,
      items,
    }
  );
}
