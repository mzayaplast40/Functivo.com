"use client";

import React from "react";
import { renderRtlBidi } from "@/lib/bidi";
import { SUPPORTED_CURRENCIES } from "../engine/constants";
import type { EcommerceInput } from "../engine/types";
import type { EcommerceLocaleBundle } from "../i18n/types";
import { LocaleNumericInput, ToggleSwitchRow } from "./FieldControls";

export function StoreForm({
  input,
  onChange,
  copy,
}: {
  input: EcommerceInput;
  onChange: (patch: Partial<EcommerceInput>) => void;
  copy: EcommerceLocaleBundle;
}) {
  return (
    <section className="space-y-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-[#0d1924]">
      <h2 className="text-sm font-bold text-slate-900 dark:text-white">
        {renderRtlBidi(copy.storeHeading)}
      </h2>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        <label htmlFor="ec-currency" className="block space-y-1">
          <span className="block text-xs font-semibold text-slate-700 dark:text-slate-200">
            {renderRtlBidi(copy.currencyLabel)}
          </span>
          <select
            id="ec-currency"
            dir="ltr"
            value={input.currency}
            onChange={(e) => onChange({ currency: e.target.value })}
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-semibold text-slate-900 outline-none focus:border-amber-500 dark:border-slate-700 dark:bg-[#08111a] dark:text-white dark:focus:border-amber-400"
          >
            {SUPPORTED_CURRENCIES.map((cur) => (
              <option key={cur} value={cur}>
                {cur}
              </option>
            ))}
          </select>
        </label>

        <LocaleNumericInput
          id="ec-list-price"
          label={copy.listPriceLabel}
          value={input.listPrice}
          min={0.01}
          max={1e7}
          suffix={input.currency}
          onCommit={(v) => onChange({ listPrice: v })}
        />

        <LocaleNumericInput
          id="ec-discount-rate"
          label={copy.discountRateLabel}
          value={input.discountRate}
          scale={100}
          decimals={2}
          min={0}
          max={0.95}
          suffix="%"
          onCommit={(v) => onChange({ discountRate: v })}
        />

        <LocaleNumericInput
          id="ec-vat-rate"
          label={copy.vatRateLabel}
          value={input.vatRate}
          scale={100}
          decimals={2}
          min={0}
          max={0.5}
          suffix="%"
          onCommit={(v) => onChange({ vatRate: v })}
        />

        <LocaleNumericInput
          id="ec-shipping-charged"
          label={copy.shippingChargedLabel}
          value={input.shippingCharged}
          min={0}
          max={1e5}
          suffix={input.currency}
          onCommit={(v) => onChange({ shippingCharged: v })}
        />

        <div className="flex flex-col justify-end gap-2">
          <ToggleSwitchRow
            id="ec-tax-inclusive"
            label={copy.taxInclusiveLabel}
            checked={input.taxInclusive}
            onChange={(checked) => onChange({ taxInclusive: checked })}
          />
        </div>
      </div>

      <ToggleSwitchRow
        id="ec-ship-refunded"
        label={copy.shippingRefundedLabel}
        checked={input.shippingRefundedOnReturn}
        onChange={(checked) => onChange({ shippingRefundedOnReturn: checked })}
      />
    </section>
  );
}
