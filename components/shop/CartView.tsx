"use client";

import Link from "next/link";
import { t } from "@/content/copy";
import { MAX_QTY, writeCart } from "@/lib/cart";
import type { ProductDetail } from "@/lib/content";
import { money } from "../content/util";
import { useCart } from "./useCart";

// Cart page (prototype R.cart).
export function CartView({ catalog }: { catalog: ProductDetail[] }) {
  const { lines, rows, total } = useCart(catalog);
  const change = (index: number, d: number) =>
    writeCart(
      lines.map((l, i) =>
        i === index ? { ...l, qty: Math.min(MAX_QTY, Math.max(1, l.qty + d)) } : l,
      ),
    );
  const remove = (index: number) => writeCart(lines.filter((_, i) => i !== index));

  if (!rows.length) {
    return (
      <>
        <p className="art k">{t("emptyc")}</p>
        <Link className="btn p" href="/merch">
          {t("cont")}
        </Link>
      </>
    );
  }
  return (
    <>
      {rows.map((r) =>
        r.product ? (
          <div key={r.index} className="cr">
            <div>
              <b>{r.product.title}</b>
              <div className="m mu">
                {[
                  [r.size, r.color].filter(Boolean).join(" / "),
                  money(r.product.price),
                  r.inStock ? "" : t("sold"),
                ]
                  .filter(Boolean)
                  .join(" · ")}
              </div>
            </div>
            <div className="qty">
              <button type="button" aria-label="-" onClick={() => change(r.index, -1)}>
                −
              </button>
              <b>{r.qty}</b>
              <button type="button" aria-label="+" onClick={() => change(r.index, 1)}>
                +
              </button>
            </div>
            <div className="m">{money(r.product.price * r.qty)}</div>
            <button type="button" className="m" onClick={() => remove(r.index)}>
              {t("remove")}
            </button>
          </div>
        ) : (
          <div key={r.index} className="cr">
            <span className="mu">{t("unavail")}</span>
            <button type="button" className="m" onClick={() => remove(r.index)}>
              {t("remove")}
            </button>
          </div>
        ),
      )}
      <div className="cr">
        <b className="d" style={{ fontSize: 40 }}>
          {t("total")}
        </b>
        <b className="d" style={{ fontSize: 40 }}>
          {money(total)}
        </b>
      </div>
      <div className="bs" style={{ marginTop: 24 }}>
        <Link className="btn" href="/merch">
          {t("cont")}
        </Link>
        <Link className="btn p" href="/checkout">
          {`${t("checkout")} →`}
        </Link>
      </div>
    </>
  );
}
