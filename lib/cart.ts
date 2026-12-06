// The cart lives in the browser (localStorage), in the prototype's format: one line per product
// and option, { id: product slug, size, color, qty }. Prices and availability always come from the
// server; the cart only remembers choices.
export const CART_KEY = "mg_cart";
export const CART_EVENT = "mg-cart-change";
export const MAX_QTY = 10;
export const MAX_LINES = 20;

export type CartLine = { id: string; size: string; color: string; qty: number };

export function readCartRaw(): string {
  try {
    return localStorage.getItem(CART_KEY) ?? "[]";
  } catch {
    return "[]";
  }
}

export function parseCart(raw: string): CartLine[] {
  try {
    const lines: unknown = JSON.parse(raw);
    if (!Array.isArray(lines)) return [];
    return lines
      .filter(
        (x): x is CartLine =>
          x &&
          typeof x.id === "string" &&
          /^[a-z0-9-]{1,80}$/.test(x.id) &&
          typeof x.size === "string" &&
          x.size.length <= 40 &&
          typeof x.color === "string" &&
          x.color.length <= 40 &&
          Number.isInteger(x.qty) &&
          x.qty > 0 &&
          x.qty <= MAX_QTY,
      )
      .slice(0, MAX_LINES);
  } catch {
    return [];
  }
}

export const countItems = (raw: string) => parseCart(raw).reduce((sum, x) => sum + x.qty, 0);

export function writeCart(lines: CartLine[]) {
  try {
    localStorage.setItem(CART_KEY, JSON.stringify(lines.slice(0, MAX_LINES)));
  } catch {
    // storage unavailable (private mode): the cart just won't persist
  }
  window.dispatchEvent(new Event(CART_EVENT));
}

export function addToCart(line: CartLine) {
  const lines = parseCart(readCartRaw());
  const same = lines.find(
    (x) => x.id === line.id && x.size === line.size && x.color === line.color,
  );
  if (same) same.qty = Math.min(MAX_QTY, same.qty + line.qty);
  else lines.push({ ...line, qty: Math.min(MAX_QTY, line.qty) });
  writeCart(lines);
}

export function subscribeCart(onChange: () => void): () => void {
  window.addEventListener("storage", onChange);
  window.addEventListener(CART_EVENT, onChange);
  return () => {
    window.removeEventListener("storage", onChange);
    window.removeEventListener(CART_EVENT, onChange);
  };
}
