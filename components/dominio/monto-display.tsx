const FORMATTERS: Record<string, Intl.NumberFormat> = {
  CRC: new Intl.NumberFormat('es-CR', { style: 'currency', currency: 'CRC', minimumFractionDigits: 2 }),
  USD: new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: 2 }),
};

export function MontoDisplay({ monto, moneda }: { monto: number; moneda: 'CRC' | 'USD' }) {
  const formatter = FORMATTERS[moneda] ?? FORMATTERS.CRC;
  return (
    <span className="font-mono tabular-nums text-right">
      {formatter.format(monto)}
    </span>
  );
}
