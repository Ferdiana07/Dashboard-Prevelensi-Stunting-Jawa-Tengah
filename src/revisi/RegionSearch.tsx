import { useId, useState } from 'react'
import { Search, X } from 'lucide-react'
import type { StuntingRow } from '../types'

const norm = (text: string) => text.toLocaleLowerCase('id-ID')
const bare = (name: string) => norm(name.replace(/^(Kab\.|Kota)\s*/, ''))

// Revisi: pencarian wilayah dipindah ke bilah filter, dengan saran otomatis. Memilih hasil = memilih wilayah
// (disorot di peta dan tabel, ringkasan muncul di bawah peta).
export function RegionSearch({ areas, selectedName, onPick }: { areas: StuntingRow[]; selectedName: string | null; onPick: (code: string) => void }) {
  const id = useId()
  const [query, setQuery] = useState('')
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState(0)
  const [seen, setSeen] = useState(selectedName)
  if (seen !== selectedName) {
    // Pilihan dari peta/tabel/dropdown ikut tampil di kotak; menutup pilihan mengosongkannya.
    setSeen(selectedName)
    setQuery(selectedName ?? '')
  }
  const q = norm(query.trim())
  const matches = q && q !== norm(selectedName ?? '')
    ? areas.filter(row => norm(row.name).includes(q)).sort((a, b) => Number(!bare(a.name).startsWith(q)) - Number(!bare(b.name).startsWith(q)) || a.name.localeCompare(b.name, 'id')).slice(0, 8)
    : []
  const expanded = open && q.length > 0 && q !== norm(selectedName ?? '')
  function pick(row: StuntingRow) { onPick(row.code); setQuery(row.name); setOpen(false) }
  function onKeyDown(event: React.KeyboardEvent<HTMLInputElement>) {
    if (event.key === 'ArrowDown') { event.preventDefault(); setOpen(true); setActive(index => Math.min(index + 1, matches.length - 1)) }
    else if (event.key === 'ArrowUp') { event.preventDefault(); setActive(index => Math.max(index - 1, 0)) }
    else if (event.key === 'Enter' && expanded && matches[active]) { event.preventDefault(); pick(matches[active]) }
    else if (event.key === 'Escape') setOpen(false)
  }
  function mark(name: string) {
    const at = norm(name).indexOf(q)
    return at < 0 ? name : <>{name.slice(0, at)}<mark>{name.slice(at, at + q.length)}</mark>{name.slice(at + q.length)}</>
  }
  return <div className="region-search">
    <Search size={15} aria-hidden="true" />
    <input id={`${id}-input`} role="combobox" aria-label="Cari wilayah" aria-autocomplete="list" aria-expanded={expanded} aria-controls={`${id}-list`}
      aria-activedescendant={expanded && matches[active] ? `${id}-${matches[active].code}` : undefined} placeholder="Cari kabupaten/kota…" autoComplete="off"
      value={query} onChange={event => { setQuery(event.target.value); setOpen(true); setActive(0) }} onFocus={() => setOpen(true)} onBlur={() => setOpen(false)} onKeyDown={onKeyDown} />
    {query && <button type="button" className="search-clear" aria-label="Hapus pencarian" onMouseDown={event => event.preventDefault()} onClick={() => { setQuery(''); setOpen(false) }}><X size={14} /></button>}
    {expanded && <ul id={`${id}-list`} role="listbox" aria-label="Saran wilayah" className="search-list">
      {matches.map((row, index) => <li key={row.code} id={`${id}-${row.code}`} role="option" aria-selected={index === active}
        onMouseDown={event => { event.preventDefault(); pick(row) }} onMouseEnter={() => setActive(index)}>
        <span>{mark(row.name)}</span><small>{row.type}</small>
      </li>)}
      {!matches.length && <li className="search-empty" role="option" aria-selected={false} aria-disabled="true">Tidak ada wilayah “{query.trim()}”</li>}
    </ul>}
  </div>
}
