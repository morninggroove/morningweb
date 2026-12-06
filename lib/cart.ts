// Cart storage helpers. The cart itself is built in Phase 6; the header badge needs the count now.
// Key kept from the prototype so the format stays compatible.
export const CART_KEY = "mg_cart";
export const CART_EVENT = "mg-cart-change";

export type CartLine = { id: string; size: string; color: string; qty: number };

export function readCartRaw(): string {
  try {
    return localStorage.getItem(CART_KEY) ?? "[]";
  } catch {
    return "[]";
  }
}

export function countItems(raw: string): number {
  try {
    const lines: unknown = JSON.parse(raw);
    if (!Array.isArray(lines)) return 0;
    return lines.reduce((sum: number, line) => {
      const qty = Number((line as Partial<CartLine>)?.qty);
      return qty > 0 && qty <= 10 ? sum + qty : sum;
    }, 0);
  } catch {
    return 0;
  }
}

export function subscribeCart(onChange: () => void): () => void {
  window.addEventListener("storage", onChange);
  window.addEventListener(CART_EVENT, onChange);
  return () => {
    window.removeEventListener("storage", onChange);
    window.removeEventListener(CART_EVENT, onChange);
  };
}
