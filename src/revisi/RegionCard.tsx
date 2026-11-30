import { ArrowDown, ArrowRight, ArrowUp, Minus, X } from 'lucide-react'
import { CATEGORIES, category, K6_DOWN, K6_UP } from '../lib/calculations'
import { percent, signed } from '../lib/format'
import { YEARS, type StuntingRow, type Year } from '../types'

// Revisi B1: ringkasan wilayah terpilih langsung di bawah peta, sehingga arah perubahan terbaca tanpa menggulir ke grafik tren.
export function RegionCard({ row, all, year, onClose, onShowTrend }: { row: StuntingRow; all: StuntingRow[]; year: Year; onClose: () => void; onShowTrend: () => void }) {
  const values = YEARS.map(t => ({ year: t, value: all.find(item => item.code === row.code && item.year === t)?.prevalence ?? null }))
  const last = values[2].value !== null && values[1].value !== null ? values[2].value - values[1].value : null
  const verdict = last === null ? null : Math.abs(last) < 0.05 ? 'Tetap sama' : last > 0 ? 'Memburuk (prevalensi naik)' : 'Membaik (prevalensi turun)'
  const info = CATEGORIES[category(row.prevalence)]
  return <div className="region-card" role="region" aria-labelledby="region-card-title" aria-live="polite">
    <div className="region-card-head">
      <div><h3 id="region-card-title">{row.name}</h3><p>{row.type} · {year}: <strong style={{ color: info.text }}>{percent(row.prevalence)} ({info.label})</strong></p></div>
      <button className="icon-button" type="button" aria-label="Tutup ringkasan wilayah" onClick={onClose}><X size={16} /></button>
    </div>
    <ol className="region-steps" aria-label="Prevalensi per tahun">
      {values.map((item, index) => {
        const previous = index > 0 ? values[index - 1].value : null
        const delta = previous !== null && item.value !== null ? item.value - previous : null
        const Icon = delta === null ? null : Math.abs(delta) < 0.05 ? Minus : delta > 0 ? ArrowUp : ArrowDown
        return <li key={item.year} className={item.year === year ? 'current' : undefined}>
          {index > 0 && <span className="step-arrow" aria-hidden="true"><ArrowRight size={14} /></span>}
          <span className="step-year">{item.year}</span>
          <strong>{item.value === null ? '—' : percent(item.value)}</strong>
          {delta !== null && Icon && <span className="step-delta" style={{ color: Math.abs(delta) < 0.05 ? '#5d6876' : delta > 0 ? K6_UP : K6_DOWN }}><Icon size={12} aria-hidden="true" />{signed(delta)}</span>}
        </li>
      })}
    </ol>
    <div className="region-card-foot">
      {verdict && <p><span>2021 → 2022:</span> <strong style={{ color: last! > 0.05 ? K6_UP : last! < -0.05 ? K6_DOWN : undefined }}>{verdict}</strong></p>}
      <button type="button" className="text-button" onClick={onShowTrend}>Lihat tren lengkap ↓</button>
    </div>
  </div>
}
