import { VARIANTS, type Variant } from '../app/Root';

const LABELS: Record<Variant, { name: string; axis: string }> = {
  a: { name: 'A · Margen', axis: 'letterpress, papel cálido' },
  b: { name: 'B · Registro', axis: 'ledger, medianoche, mono' },
  c: { name: 'C · Riso', axis: 'dos tintas, collage' },
  d: { name: 'D · nts', axis: 'escenario oscuro, app viva' },
  e: { name: 'E · tablero', axis: 'lienzo espacial, papel, cristal' },
};

export default function Switcher({ value, onChange }: { value: Variant; onChange: (next: Variant) => void }) {
  return (
    <div className="switcher" role="group" aria-label="Prototipos de dirección de arte">
      <span className="switcher-note">prototipo</span>
      {VARIANTS.map((variant, index) => (
        <button
          key={variant}
          type="button"
          className="switcher-btn"
          aria-pressed={value === variant}
          aria-label={`${LABELS[variant].name} — ${LABELS[variant].axis} (tecla ${index + 1})`}
          title={`${LABELS[variant].name} — ${LABELS[variant].axis}`}
          onClick={() => onChange(variant)}
        >
          <span>{variant.toUpperCase()}</span>
        </button>
      ))}
    </div>
  );
}
