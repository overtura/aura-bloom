import { expect, test, type Page } from '@playwright/test'

async function createAura(page: Page) {
  await page.goto('/')
  await page.getByRole('button', { name: '연꽃' }).click()
  await page.getByRole('button', { name: '오라 피우기' }).click()
  await expect(page.locator('.aura-canvas')).toBeVisible()
  await expect(page.locator('.aura-canvas')).toHaveAttribute('data-family', 'lotus')
  await expect(page.getByRole('heading', { level: 2 })).toBeVisible()
}

test('creates, varies, pauses, and exports a deterministic aura', async ({ page }) => {
  await createAura(page)
  const canvas = page.locator('.aura-canvas')
  const initialVariation = await canvas.getAttribute('data-variation')

  await page.getByRole('button', { name: '다른 결로 피우기' }).click()
  await expect(canvas).not.toHaveAttribute('data-variation', initialVariation ?? '0')
  await page.getByRole('button', { name: '움직임 멈춤' }).click()
  await expect(page.getByRole('button', { name: '움직임 재개' })).toBeVisible()

  const download = page.waitForEvent('download')
  await page.getByRole('button', { name: 'PNG 저장' }).click()
  await expect((await download).suggestedFilename()).toMatch(/\.png$/)
})

test('shows an actionable model error', async ({ page }) => {
  await page.goto('/')
  await page.getByLabel('지금 떠오르는 장면이나 문장').fill('__error__')
  await page.getByRole('button', { name: '오라 피우기' }).click()
  await expect(page.getByRole('alert')).toContainText('테스트 모델 오류')
  await expect(page.getByRole('button', { name: '다시 시도' })).toBeVisible()
})

test('works at 320px with reduced motion', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 720 })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await createAura(page)
  const fitsViewport = await page.evaluate(
    () => document.documentElement.scrollWidth <= window.innerWidth,
  )
  expect(fitsViewport).toBe(true)
  await expect(page.locator('.aura-canvas canvas')).toBeVisible()
})
