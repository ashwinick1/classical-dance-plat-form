import React from "react";
import { Link } from "react-router-dom";
import { Heart, ShoppingCart } from "lucide-react";

/* The cart and the wishlist live in this browser (localStorage). No server needed until checkout. */

function makeStore(key, valid) {
  const read = () => { try { const v = JSON.parse(localStorage.getItem(key) || "[]"); return Array.isArray(v) ? v.filter(valid) : []; } catch { return []; } };
  let value = read();
  const listeners = new Set();
  const commit = (next) => {
    value = next;
    try { localStorage.setItem(key, JSON.stringify(next)); } catch { /* storage blocked: kept until the page closes */ }
    listeners.forEach((f) => f());
  };
  if (typeof window !== "undefined") window.addEventListener("storage", (e) => { if (e.key === key) commit(read()); });
  return { get: () => value, commit, subscribe: (f) => { listeners.add(f); return () => listeners.delete(f); } };
}

/* ---------- cart ---------- */
const cartStore = makeStore("cdp_cart", (x) => x && Number.isInteger(x.id) && typeof x.name === "string" && Number(x.price) > 0 && Number.isInteger(x.qty) && x.qty > 0);

export function useCart() {
  const list = React.useSyncExternalStore(cartStore.subscribe, cartStore.get, cartStore.get);
  const count = list.reduce((n, x) => n + x.qty, 0);
  const total = list.reduce((n, x) => n + x.qty * x.price, 0);
  const items = list;
  return {
    items, count, total,
    add(p, qty = 1) {
      const at = items.find((x) => x.id === p.id);
      if (at) cartStore.commit(items.map((x) => (x.id === p.id ? { ...x, qty: Math.min(10, x.qty + qty) } : x)));
      else cartStore.commit([...items, { id: p.id, name: p.name, price: p.price, imageUrl: p.imageUrl || "", qty: Math.min(10, qty) }]);
    },
    setQty(id, qty) { cartStore.commit(qty < 1 ? items.filter((x) => x.id !== id) : items.map((x) => (x.id === id ? { ...x, qty: Math.min(10, qty) } : x))); },
    remove(id) { cartStore.commit(items.filter((x) => x.id !== id)); },
    clear() { cartStore.commit([]); },
  };
}

/* ---------- wishlist (product ids) ---------- */
const wishStore = makeStore("cdp_wishlist", (x) => Number.isInteger(x));

export function useWishlist() {
  const ids = React.useSyncExternalStore(wishStore.subscribe, wishStore.get, wishStore.get);
  return {
    ids,
    count: ids.length,
    has: (id) => ids.includes(id),
    toggle: (id) => wishStore.commit(ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id]),
    remove: (id) => wishStore.commit(ids.filter((x) => x !== id)),
  };
}

/* ---------- the two icons in the header ---------- */
export function HeaderShopIcons() {
  const { count: cartCount } = useCart();
  const { count: wishCount } = useWishlist();
  return (
    <>
      <Link to="/wishlist" className="sh-hi" aria-label={`Wishlist, ${wishCount} saved`}>
        <Heart size={20} />
        {wishCount > 0 && <span className="sh-badge">{wishCount}</span>}
      </Link>
      <Link to="/cart" className="sh-hi" aria-label={`Cart, ${cartCount} items`}>
        <ShoppingCart size={20} />
        {cartCount > 0 && <span className="sh-badge">{cartCount}</span>}
      </Link>
    </>
  );
}
