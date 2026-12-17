export function amountInMinorUnits(value) {
  if (typeof value !== "string" || !/^\d{1,6}(?:\.\d{1,2})?$/.test(value)) return null;
  const [whole, fractional = ""] = value.split(".");
  return Number(whole) * 100 + Number(fractional.padEnd(2, "0"));
}

export function formatFunding(amountMinor, currency = "usd") {
  const format = new Intl.NumberFormat("en-US", {
    style: "currency", currency: currency.toUpperCase(), currencyDisplay: "code",
  });
  return format.format(amountMinor / 10 ** format.resolvedOptions().maximumFractionDigits);
}
