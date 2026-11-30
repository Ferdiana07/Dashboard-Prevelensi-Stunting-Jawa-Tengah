import { test, expect, type Page } from '@playwright/test'

// Versi revisi (/revisi/) dari temuan Laporan Pengujian Visual (L3) dan Kinerja (L4); versi saat uji (/) tidak berubah.
const SHOTS = process.env.REVISI_SHOTS

async function ready(page: Page, path = '/revisi/') {
  await page.goto(path)
  await page.locator('.dashboard-grid [data-region]').first().waitFor()
}

test('B2: year 2021 shows the year chip, the direct answer, neutral bars and a per-year tooltip', async ({ page }) => {
  await ready(page)
  await expect(page.locator('.version-note')).toContainText('Versi revisi')
  await expect(page.locator('.guide-hint')).toContainText('Klik wilayah di peta')
  await page.locator('#year').selectOption('2021')
  const panel = page.locator('.group-panel')
  await expect(panel.locator('.year-chip')).toHaveText('Tahun 2021')
  await expect(page.getByTestId('group-answer')).toHaveText('Kabupaten lebih tinggi 1,0 pp daripada kota pada 2021')
  await expect(panel.locator('.bar-chart')).toHaveAttribute('aria-label', /Kota 2021: 19,1%, Kabupaten 2021: 20,1%/)
  // Warna identitas, bukan warna kategori risiko peta.
  const fills = await panel.locator('[data-group]').evaluateAll(nodes => nodes.map(node => node.getAttribute('fill')))
  expect(fills).toEqual(['#9bb7d4', '#3d5a80'])
  await panel.locator('[data-group="Kabupaten"]').hover()
  await expect(panel.locator('.group-tooltip strong')).toHaveText('Kabupaten, 2021: 20,1%')
  if (SHOTS) await page.screenshot({ path: `${SHOTS}/revisi-b2-2021.png` })
})

test('Clicking a bar highlights that group on the map and the legend toggle clears it', async ({ page }) => {
  await ready(page)
  await page.locator('.group-panel [data-group="Kabupaten"]').click()
  await expect(page.locator('.group-legend button', { hasText: 'Kabupaten' })).toHaveAttribute('aria-pressed', 'true')
  await expect(page.locator('.map-focus-note')).toContainText('semua kabupaten')
  // 6 kota diredupkan; Kab. Temanggung tetap terang.
  await expect(page.locator('.map-canvas g.map-dimmed path[data-region]')).toHaveCount(6)
  await expect(page.locator('g:has(> [data-region="3323"])')).not.toHaveClass(/map-dimmed/)
  await page.locator('.group-legend button', { hasText: 'Kabupaten' }).click()
  await expect(page.locator('.map-dimmed')).toHaveCount(0)
})

test('B1: clicking Temanggung shows the 2019-2022 summary under the map', async ({ page }) => {
  await ready(page)
  await page.locator('[data-region="3323"]').click()
  const card = page.locator('.region-card')
  await expect(card.locator('h3')).toHaveText('Kab. Temanggung')
  await expect(card.locator('.region-steps')).toContainText('20,5%')
  await expect(card.locator('.region-steps')).toContainText('28,9%')
  await expect(card).toContainText('Memburuk (prevalensi naik)')
  // Ringkasan berada di dalam panel peta, terlihat tanpa menggulir.
  await expect(card).toBeInViewport()
  if (SHOTS) await page.screenshot({ path: `${SHOTS}/revisi-b1-temanggung.png` })
  await card.getByRole('button', { name: 'Lihat tren lengkap ↓' }).click()
  await expect(page.locator('.trend-panel')).toHaveClass(/trend-flash/)
  await expect(page.locator('#trend-area')).toHaveValue('3323')
})

test('Search in the filter bar suggests regions and selects them on map and table', async ({ page }) => {
  await ready(page)
  await expect(page.locator('.ranking-panel .search-wrap')).toHaveCount(0)
  const box = page.getByRole('combobox', { name: 'Cari wilayah' })
  await box.fill('teman')
  await expect(page.getByRole('listbox', { name: 'Saran wilayah' }).getByRole('option')).toHaveText(['Kab. TemanggungKabupaten'])
  await box.press('Enter')
  await expect(box).toHaveValue('Kab. Temanggung')
  await expect(page.locator('#region')).toHaveValue('3323')
  await expect(page.locator('[data-outline="selected"]')).toHaveAttribute('data-code', '3323')
  await expect(page.locator('tr.selected-row')).toContainText('Kab. Temanggung')
  await expect(page.locator('.region-card h3')).toHaveText('Kab. Temanggung')
  await page.getByRole('button', { name: 'Tutup ringkasan wilayah' }).click()
  await expect(box).toHaveValue('')
  await box.fill('zzz')
  await expect(page.locator('.search-empty')).toHaveText('Tidak ada wilayah “zzz”')
})

test('Map legend explains the city dots and the subtitle names the highest region', async ({ page }) => {
  await ready(page)
  await expect(page.locator('.city-legend')).toContainText('Titik = kota (6 kota)')
  await expect(page.locator('.map-heading p')).toContainText('Tertinggi: Kab. Brebes 29,1%')
  await expect(page.locator('.page-footer a[download]')).toHaveAttribute('href', '/data/stunting.csv')
  if (SHOTS) await page.screenshot({ path: `${SHOTS}/revisi-desktop.png` })
})

test('The guide hint can be closed and stays closed', async ({ page }) => {
  await ready(page)
  await page.getByRole('button', { name: 'Tutup petunjuk' }).click()
  await expect(page.locator('.guide-hint')).toHaveCount(0)
  await page.reload()
  await page.locator('.dashboard-grid [data-region]').first().waitFor()
  await expect(page.locator('.guide-hint')).toHaveCount(0)
})

test('Narrow screen: one column, search on its own row, 40px touch targets', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await ready(page)
  await expect(page.locator('.guide-hint .narrow-note')).toBeVisible()
  const zoom = await page.getByRole('button', { name: 'Perbesar peta' }).boundingBox()
  expect(zoom?.height).toBeGreaterThanOrEqual(40)
  await page.locator('[data-region="3323"]').click()
  await expect(page.locator('.region-card')).toContainText('Memburuk')
  if (SHOTS) await page.screenshot({ path: `${SHOTS}/revisi-mobile.png`, fullPage: true })
})

test('The tested version at / keeps its original look', async ({ page }) => {
  await ready(page, '/')
  await expect(page.locator('.guide-hint, .version-note, .region-search, .city-legend')).toHaveCount(0)
  await expect(page.locator('.ranking-panel .search-wrap')).toHaveCount(1)
  await page.locator('[data-region="3323"]').click()
  await expect(page.locator('.region-card')).toHaveCount(0)
  await expect(page.locator('.comparison-panel h2')).toHaveText('Rata-rata Prevalensi: Kota vs Kabupaten (2022)')
})
