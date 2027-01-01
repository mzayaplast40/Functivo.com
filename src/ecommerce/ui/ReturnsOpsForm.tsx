"use client";

import React from "react";
import { renderRtlBidi } from "@/lib/bidi";
import type { CommissionBase, EcommerceInput } from "../engine/types";
import type { EcommerceLocaleBundle } from "../i18n/types";
import { LocaleNumericInput, ToggleSwitchRow } from "./FieldControls";

export function ReturnsOpsForm({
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
        {renderRtlBidi(copy.opsHeading)}
      </h2>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        <LocaleNumericInput
          id="ec-cogs"
          label={copy.landedCogsLabel}
          value={input.landedCogs}
          min={0}
          max={1e7}
          suffix={input.currency}
          onCommit={(v) => onChange({ landedCogs: v })}
        />

        <LocaleNumericInput
          id="ec-fulfillment"
          label={copy.fulfillmentLabel}
          value={input.fulfillmentPerOrder}
          min={0}
          max={1e5}
          suffix={input.currency}
          onCommit={(v) => onChange({ fulfillmentPerOrder: v })}
        />

        <LocaleNumericInput
          id="ec-shipping-actual"
          label={copy.shippingActualLabel}
          value={input.shippingActual}
          min={0}
          max={1e5}
          suffix={input.currency}
          onCommit={(v) => onChange({ shippingActual: v })}
        />

        <LocaleNumericInput
          id="ec-gateway-pct"
          label={copy.gatewayPctLabel}
          value={input.gatewayPct}
          scale={100}
          decimals={2}
          min={0}
          max={0.3}
          suffix="%"
          onCommit={(v) => onChange({ gatewayPct: v })}
        />

        <LocaleNumericInput
          id="ec-gateway-fixed"
          label={copy.gatewayFixedLabel}
          value={input.gatewayFixed}
          min={0}
          max={1e4}
          suffix={input.currency}
          onCommit={(v) => onChange({ gatewayFixed: v })}
        />

        <LocaleNumericInput
          id="ec-gateway-refund"
          label={copy.gatewayRefundShareLabel}
          value={input.gatewayFeeRefundShare}
          scale={100}
          decimals={1}
          min={0}
          max={1}
          suffix="%"
          onCommit={(v) => onChange({ gatewayFeeRefundShare: v })}
        />

        <LocaleNumericInput
          id="ec-comm-pct"
          label={copy.commissionPctLabel}
          value={input.commissionPct}
          scale={100}
          decimals={2}
          min={0}
          max={0.6}
          suffix="%"
          onCommit={(v) => onChange({ commissionPct: v })}
        />

        <label htmlFor="ec-comm-base" className="block space-y-1">
          <span className="block text-xs font-semibold text-slate-700 dark:text-slate-200">
            {renderRtlBidi(copy.commissionBaseLabel)}
          </span>
          <select
            id="ec-comm-base"
            value={input.commissionBase}
            onChange={(e) => onChange({ commissionBase: e.target.value as CommissionBase })}
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-semibold text-slate-900 outline-none focus:border-amber-500 dark:border-slate-700 dark:bg-[#08111a] dark:text-white dark:focus:border-amber-400"
          >
            <option value="net">{copy.commissionBaseNet}</option>
            <option value="gross">{copy.commissionBaseGross}</option>
          </select>
        </label>

        <div className="flex flex-col justify-end">
          <ToggleSwitchRow
            id="ec-comm-refunded"
            label={copy.commissionRefundedLabel}
            checked={input.commissionRefundedOnReturn}
            onChange={(checked) => onChange({ commissionRefundedOnReturn: checked })}
          />
        </div>

        <LocaleNumericInput
          id="ec-cod-share"
          label={copy.codShareLabel}
          value={input.codShare}
          scale={100}
          decimals={1}
          min={0}
          max={1}
          suffix="%"
          onCommit={(v) => onChange({ codShare: v })}
        />

        <LocaleNumericInput
          id="ec-cod-fee"
          label={copy.codFeePctLabel}
          value={input.codFeePct}
          scale={100}
          decimals={2}
          min={0}
          max={0.25}
          suffix="%"
          onCommit={(v) => onChange({ codFeePct: v })}
        />

        <LocaleNumericInput
          id="ec-return-rate"
          label={copy.returnRateLabel}
          value={input.returnRate}
          scale={100}
          decimals={1}
          min={0}
          max={1}
          suffix="%"
          onCommit={(v) => onChange({ returnRate: v })}
        />

        <LocaleNumericInput
          id="ec-salvage"
          label={copy.salvageRecoveryLabel}
          value={input.salvageRecovery}
          scale={100}
          decimals={1}
          min={0}
          max={1}
          suffix="%"
          onCommit={(v) => onChange({ salvageRecovery: v })}
        />

        <LocaleNumericInput
          id="ec-rev-log"
          label={copy.reverseLogisticsLabel}
          value={input.reverseLogisticsPerReturn}
          min={0}
          max={1e5}
          suffix={input.currency}
          onCommit={(v) => onChange({ reverseLogisticsPerReturn: v })}
        />
      </div>
    </section>
  );
}
