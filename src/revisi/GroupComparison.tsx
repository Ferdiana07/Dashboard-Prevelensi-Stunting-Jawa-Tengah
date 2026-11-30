import { Bar, BarChart, CartesianGrid, Cell, LabelList, Rectangle, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { metrics, TARGET } from '../lib/calculations'
import { number, percent } from '../lib/format'
import { prevalenceScale } from '../lib/visualEncoding'
import type { AreaType, StuntingRow, Year } from '../types'

// Revisi D3/B2: warna identitas kelompok yang netral, bukan hue kategori risiko yang juga dipakai peta.
const GROUP_COLORS: Record<AreaType, { fill: string; stroke: string }> = {
  Kota: { fill: '#9bb7d4', stroke: '#4f6f91' },
  Kabupaten: { fill: '#3d5a80', stroke: '#22364f' },
}

interface Props { rows: StuntingRow[]; all: StuntingRow[]; year: Year; highlight: AreaType | null; onHighlight: (type: AreaType | null) => void }
interface Item { name: AreaType; value: number; count: number }

export function GroupComparison({ rows, all, year, highlight, onHighlight }: Props) {
  const values = metrics(rows)
  const data: Item[] = ([['Kota', values.city], ['Kabupaten', values.district]] as const)
    .filter((item): item is readonly [AreaType, number] => item[1] !== null)
    .map(([name, value]) => ({ name, value, count: rows.filter(row => row.type === name).length }))
  const { maximum, ticks } = prevalenceScale(all)
  const gap = values.gap
  const answer = gap === null ? null : Math.abs(gap) < 0.05 ? `Kota dan kabupaten sama tinggi pada ${year}`
    : `${gap > 0 ? 'Kabupaten' : 'Kota'} lebih tinggi ${number(Math.abs(gap))} pp daripada ${gap > 0 ? 'kota' : 'kabupaten'} pada ${year}`
  const toggle = (name: AreaType) => onHighlight(highlight === name ? null : name)
  function barShape(input: unknown) {
    const { x = 0, y = 0, width = 0, height = 0, name } = input as { x?: number; y?: number; width?: number; height?: number; name: AreaType }
    const color = GROUP_COLORS[name]
    const active = highlight === name
    return <Rectangle x={x} y={y} width={width} height={height} radius={3} fill={color.fill} stroke={active ? '#0f1c2b' : color.stroke}
      strokeWidth={active ? 2.5 : 1} fillOpacity={highlight && !active ? .45 : 1} data-group={name} className="group-bar" />
  }
  return <section className="panel comparison-panel group-panel" aria-labelledby="comparison-title">
    <div className="comparison-heading"><h2 id="comparison-title">Rata-rata Prevalensi: Kota vs Kabupaten <span key={year} className="year-chip">Tahun {year}</span></h2></div>
    {answer && <p key={`answer-${year}`} className="group-answer" data-testid="group-answer">{answer}</p>}
    <div className="bar-chart group-chart" role="img" aria-label={data.map(item => `${item.name} ${year}: ${percent(item.value)}`).join(', ') + '. Target 14%.'}>
      <ResponsiveContainer width="100%" height="100%" minWidth={0}>
        <BarChart data={data} layout="vertical" margin={{ top: 17, right: 55, bottom: 0, left: 0 }} barSize={18}>
          <CartesianGrid horizontal={false} stroke="#e2e6eb" />
          <XAxis type="number" domain={[0, maximum]} ticks={ticks} tickFormatter={value => `${value}%`} height={20} tickLine={false} axisLine={{ stroke: '#7c8794' }} tick={{ fill: '#455363', fontSize: 12 }} />
          <YAxis type="category" dataKey="name" width={96} interval={0} axisLine={false} tickLine={false} tick={{ fill: '#171a20', fontSize: 13 }} />
          <Tooltip cursor={{ fill: '#f1f4f8' }} content={({ active, payload }) => {
            const item = active ? payload?.[0]?.payload as Item | undefined : undefined
            return item ? <div className="group-tooltip"><strong>{item.name}, {year}: {percent(item.value)}</strong><span>Rata-rata {item.count} {item.name.toLowerCase()} · klik untuk menyorot di peta</span></div> : null
          }} />
          <Bar dataKey="value" shape={barShape} isAnimationActive={false} onClick={(_, index) => toggle(data[index].name)} cursor="pointer">
            {data.map(item => <Cell key={item.name} fill={GROUP_COLORS[item.name].fill} />)}
            <LabelList dataKey="value" position="right" formatter={value => percent(Number(value))} fill="#171a20" fontSize={16} fontWeight={750} />
          </Bar>
          <ReferenceLine x={TARGET} stroke="#20242a" strokeDasharray="5 3" strokeWidth={1.5} label={{ value: 'Target 14%', position: 'top', fill: '#24272d', fontSize: 12, fontWeight: 650 }} />
        </BarChart>
      </ResponsiveContainer>
    </div>
    <div className="group-legend" role="group" aria-label="Sorot kelompok di peta">
      <span className="group-meaning">Batang = rata-rata prevalensi kelompok pada tahun {year}. Sorot di peta:</span>
      {data.map(item => <button key={item.name} type="button" aria-pressed={highlight === item.name} onClick={() => toggle(item.name)}>
        <span className="group-swatch" style={{ background: GROUP_COLORS[item.name].fill, borderColor: GROUP_COLORS[item.name].stroke }} aria-hidden="true" />{item.name}
      </button>)}
    </div>
    {data.length < 2 && <p className="scope-note">Cakupan hanya berisi {data[0]?.name.toLowerCase() ?? 'nol wilayah'}; perbandingan dua kelompok tidak tersedia.</p>}
  </section>
}
