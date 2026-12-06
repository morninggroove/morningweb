"use client";

import Link from "next/link";
import { useActionState, useEffect } from "react";
import { placeOrder } from "@/app/actions/orders";
import { t, type CopyKey } from "@/content/copy";
import { writeCart } from "@/lib/cart";
import type { ProductDetail } from "@/lib/content";
import { initialFormState } from "@/lib/forms/options";
import { money } from "../content/util";
import { Turnstile } from "../forms/Turnstile";
import { useCart } from "./useCart";

// Checkout (prototype R.checkout): customer details + order summary. Sends an order request.
export function CheckoutView({ catalog }: { catalog: ProductDetail[] }) {
  const { lines, rows, total } = useCart(catalog);
  const [state, action, pending] = useActionState(placeOrder, initialFormState);
  const v = state.ok ? {} : (state.values ?? {});
  const errors = state.ok ? {} : (state.fieldErrors ?? {});

  useEffect(() => {
    if (state.ok) writeCart([]); // the order request is in: empty the cart
  }, [state]);

  if (state.ok) {
    return (
      <>
        <p className="art k" role="status">
          {state.message}
        </p>
        <Link className="btn p" href="/merch">
          {t("cont")}
        </Link>
      </>
    );
  }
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

  const input = (name: string, label: CopyKey, autoComplete: string, type = "text") => (
    <label className="m">
      {t(label)}
      <input
        name={name}
        type={type}
        autoComplete={autoComplete}
        defaultValue={v[name]}
        aria-invalid={errors[name] ? true : undefined}
      />
      <small className="fe" data-for={name}>
        {errors[name] ?? ""}
      </small>
    </label>
  );

  return (
    <div className="two">
      <form className="f" action={action} noValidate>
        <input type="hidden" name="cart" value={JSON.stringify(lines)} />
        {input("name", "name", "name")}
        {input("email", "email", "email", "email")}
        {input("phone", "ck_phone", "tel", "tel")}
        {input("address", "ck_address", "street-address")}
        {input("city", "ck_city", "address-level2")}
        {input("country", "ck_country", "country-name")}
        <Turnstile action="checkout" resetSignal={state} />
        <div className="er" role="status" aria-live="polite">
          {pending ? t("sending") : state.message}
        </div>
        <button className="btn p" type="submit" disabled={pending}>
          {t("ck_send")}
        </button>
        <p className="m mu">
          {`${t("ck_note")} `}
          {/* Consumer law: the terms must also be available in Georgian before ordering. */}
          <Link className="lgl" href="/ka/terms" hrefLang="ka" lang="ka">
            პირობები ქართულად
          </Link>
        </p>
      </form>
      <div>
        <div className="m sub">{t("ck_sum")}</div>
        {rows.map((r) =>
          r.product ? (
            <div key={r.index} className="cr">
              <span>{`${r.product.title} × ${r.qty}`}</span>
              <span className="m">{money(r.product.price * r.qty)}</span>
            </div>
          ) : null,
        )}
        <div className="cr">
          <b className="d" style={{ fontSize: 34 }}>
            {t("total")}
          </b>
          <b className="d" style={{ fontSize: 34 }}>
            {money(total)}
          </b>
        </div>
      </div>
    </div>
  );
}
