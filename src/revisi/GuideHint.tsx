import { useState } from 'react'
import { Lightbulb, X } from 'lucide-react'

const KEY = 'revisi-guide-hidden'
function initiallyHidden() {
  try { return window.localStorage.getItem(KEY) === '1' } catch { return false }
}

// Revisi: petunjuk singkat urutan baca (SUS Q10 dan Q2 terendah: pengguna merasa perlu banyak belajar).
export function GuideHint() {
  const [hidden, setHidden] = useState(initiallyHidden)
  if (hidden) return null
  function close() {
    setHidden(true)
    try { window.localStorage.setItem(KEY, '1') } catch { /* penyimpanan tidak tersedia: cukup sembunyikan untuk sesi ini */ }
  }
  return <aside className="guide-hint" aria-label="Cara memakai dashboard">
    <Lightbulb size={18} aria-hidden="true" />
    <ol>
      <li><strong>Pilih Tahun</strong> di atas: semua panel ikut berubah.</li>
      <li><strong>Klik wilayah di peta</strong> (atau ketik di kotak cari): ringkasan 2019–2022 muncul di bawah peta.</li>
      <li><strong>Klik batang Kota/Kabupaten</strong> untuk menyorot kelompok itu di peta.</li>
    </ol>
    <p className="narrow-note">Layar sempit: panel tersusun satu kolom. Gulir ke bawah untuk grafik dan tabel; geser tabel ke samping untuk kolom lain.</p>
    <button type="button" className="icon-button" aria-label="Tutup petunjuk" onClick={close}><X size={16} /></button>
  </aside>
}
