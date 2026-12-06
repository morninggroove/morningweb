"use client";

import Link from "next/link";
import { useState } from "react";
import { t, type CopyKey } from "@/content/copy";
import { addToCart, MAX_QTY } from "@/lib/cart";
import type { ProductDetail } from "@/lib/content";
import { bg, money } from "../content/util";

const unique = (list: string[]) => [...new Set(list.filter(Boolean))];

// Product page body (prototype productPage()): gallery, options, quantity, add to cart.
export function ProductView({ product }: { product: ProductDetail }) {
  const sizes = unique(product.variants.map((v) => v.size));
  const colors = unique(product.variants.map((v) => v.color));
  const [size, setSize] = useState(sizes[0] ?? "");
  const [color, setColor] = useState(colors[0] ?? "");
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);

  const variant = product.variants.find((v) => v.size === size && v.color === color);
  const sold = !variant?.inStock;
  const choose = (fn: () => void) => {
    fn();
    setAdded(false);
  };

  const chips = (label: CopyKey, options: string[], value: string, set: (v: string) => void) =>
    options.length ? (
      <>
        <div className="m sub">{t(label)}</div>
        <div className="chips">
          {options.map((o) => (
            <button
              key={o}
              type="button"
              className={value === o ? "chip on" : "chip"}
              aria-pressed={value === o}
              onClick={() => choose(() => set(o))}
            >
              {o}
            </button>
          ))}
        </div>
      </>
    ) : null;

  const tiles = product.images.length
    ? product.images.map((url) => <div key={url} className="pim" {...bg(url)} />)
    : [1, 2, 3].map((i) => (
        <div key={i} className="pim">
          <span className="m mu">{t("phs")}</span>
        </div>
      ));

  return (
    <div className="two">
      <div className="gal">{tiles}</div>
      <div>
        <div className="m ac">{t(`cat_${product.category}` as CopyKey)}</div>
        <h1 className="d" style={{ fontSize: "clamp(44px,8vw,100px)", margin: "8px 0" }}>
          {product.title}
        </h1>
        <p className="d" style={{ fontSize: 36, margin: "0 0 6px" }}>
          {money(product.price)}
        </p>
        <p className="m mu">{`${sold ? t("sold") : t("instock")} · ${t("demop")}`}</p>
        <p className="body">{product.body}</p>
        {chips("size", sizes, size, setSize)}
        {chips("color", colors, color, setColor)}
        <div className="m sub">{t("qty")}</div>
        <div className="qty">
          <button
            type="button"
            aria-label="-"
            onClick={() => choose(() => setQty(Math.max(1, qty - 1)))}
          >
            −
          </button>
          <b>{qty}</b>
          <button
            type="button"
            aria-label="+"
            onClick={() => choose(() => setQty(Math.min(MAX_QTY, qty + 1)))}
          >
            +
          </button>
        </div>
        <div className="bs" style={{ marginTop: 22 }}>
          <button
            type="button"
            className="btn p"
            disabled={sold}
            onClick={() => {
              addToCart({ id: product.slug, size, color, qty });
              setAdded(true);
            }}
          >
            {t("add")}
          </button>
          {added ? (
            <Link className="btn" href="/cart">
              {t("viewcart")}
            </Link>
          ) : null}
        </div>
        <div className="m ac" role="status">
          {added ? t("added") : ""}
        </div>
      </div>
    </div>
  );
}
