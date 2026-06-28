import { expect, type Page, test } from "playwright/test"

type ViewportCase = {
  readonly name: "mobile" | "desktop"
  readonly width: number
  readonly height: number
  readonly screenshotPath: string
}

const VIEWPORTS = [
  {
    name: "mobile",
    width: 375,
    height: 812,
    screenshotPath: "../../.omo/evidence/task-11-mobile.png",
  },
  {
    name: "desktop",
    width: 1280,
    height: 800,
    screenshotPath: "../../.omo/evidence/task-11-desktop.png",
  },
] as const satisfies readonly ViewportCase[]

const MENU_LABELS = ["원정", "고양이", "장비", "수족관", "도감"] as const
type ProgressionMenuLabel = (typeof MENU_LABELS)[number]

const PANEL_HEADINGS = {
  원정: "원정",
  고양이: "고양이 탐험대",
  장비: "장비",
  수족관: "수족관",
  도감: "생물 도감",
} as const satisfies Record<ProgressionMenuLabel, string>

test("responsive progression panels keep dense controls readable", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" })

  for (const viewport of VIEWPORTS) {
    await page.setViewportSize({ width: viewport.width, height: viewport.height })
    await page.addInitScript(() => window.localStorage.clear())
    await page.goto("/")
    await expect(page.locator("#game-root")).toBeAttached()

    await assertReducedMotionCss(page)
    await assertEveryProgressionPanel(page, viewport.name)
    await selectMenu(page, "수족관")
    await page.locator(".panel:not([hidden])").evaluate((element) => {
      element.scrollTop = 0
    })
    await assertPanelResponsive(page, `${viewport.name}/수족관 screenshot`)
    await page.screenshot({ path: viewport.screenshotPath, fullPage: true })
  }
})

async function assertEveryProgressionPanel(page: Page, viewportName: ViewportCase["name"]): Promise<void> {
  for (const label of MENU_LABELS) {
    await selectMenu(page, label)
    await assertPanelResponsive(page, `${viewportName}/${label}`)
  }

  await selectMenu(page, "수족관")
  await expectVisiblePanelText(page, "해초 등불")
  await expectVisiblePanelText(page, "조개 아치")
  await expectVisiblePanelText(page, "진주 방울")
  await expectVisiblePanelText(page, "뒤 왼쪽")
  await expectVisiblePanelText(page, "지역 이벤트")
  await expectVisiblePanelText(page, "생물 3종 발견")

  await selectMenu(page, "도감")
  await expectVisiblePanelText(page, "생물 6종 발견")
}

async function selectMenu(page: Page, label: ProgressionMenuLabel): Promise<void> {
  const menuButton = page.locator(".bottom-menu").getByRole("button", { name: label, exact: true })
  await menuButton.click()
  await expect(menuButton).toHaveAttribute("aria-pressed", "true")
  const activePanel = page.locator(".panel:not([hidden])")
  await expect(activePanel.getByRole("heading", { name: PANEL_HEADINGS[label], exact: true })).toBeVisible()
}

async function assertPanelResponsive(page: Page, label: string): Promise<void> {
  await assertNoHorizontalOverflow(page, label)
  await assertNoClippedProgressionControls(page, label)
  await assertNoOverlappingProgressionControls(page, label)
}

async function expectVisiblePanelText(page: Page, text: string): Promise<void> {
  const result = await page.evaluate((expectedText) => {
    const panel = document.querySelector(".panel:not([hidden])")
    if (!(panel instanceof HTMLElement)) {
      return { found: false, visible: false }
    }
    const element = Array.from(panel.querySelectorAll("*")).find((candidate) =>
      candidate.textContent?.includes(expectedText),
    )
    if (!(element instanceof HTMLElement)) {
      return { found: false, visible: false }
    }
    element.scrollIntoView({ block: "center" })
    const rect = element.getBoundingClientRect()
    return {
      found: true,
      visible: rect.width > 0 && rect.height > 0 && rect.bottom > 0 && rect.top < window.innerHeight,
    }
  }, text)
  expect(result, `active panel should expose ${text}`).toEqual({ found: true, visible: true })
}

async function assertNoHorizontalOverflow(page: Page, label: string): Promise<void> {
  const overflow = await page.evaluate(() => {
    const documentWidth = document.documentElement.scrollWidth
    const viewportWidth = window.innerWidth
    return {
      documentWidth,
      viewportWidth,
      overflowing: documentWidth > viewportWidth,
    }
  })
  expect(overflow, `${label} should not create document horizontal scroll`).toEqual({
    documentWidth: overflow.viewportWidth,
    viewportWidth: overflow.viewportWidth,
    overflowing: false,
  })
}

async function assertNoClippedProgressionControls(page: Page, label: string): Promise<void> {
  const defects = await page.evaluate(() => {
    const visiblePanel = document.querySelector(".panel:not([hidden])")
    if (!(visiblePanel instanceof HTMLElement)) {
      return ["No visible panel"]
    }

    const controls = Array.from(
      visiblePanel.querySelectorAll("button, .choice-button strong, .choice-button span, .panel__meta"),
    )
    return controls.flatMap((element) => {
      if (!(element instanceof HTMLElement) || element.offsetParent === null) {
        return []
      }
      const clippedHorizontally = element.scrollWidth > element.clientWidth + 1
      const clippedVertically = element.scrollHeight > element.clientHeight + 1
      if (!clippedHorizontally && !clippedVertically) {
        return []
      }
      const name = element.textContent?.trim() ?? element.className
      return [`${name}: ${element.scrollWidth}x${element.scrollHeight} > ${element.clientWidth}x${element.clientHeight}`]
    })
  })
  expect(defects, `${label} should not clip progression controls`).toEqual([])
}

async function assertNoOverlappingProgressionControls(page: Page, label: string): Promise<void> {
  const defects = await page.evaluate(() => {
    const visiblePanel = document.querySelector(".panel:not([hidden])")
    if (!(visiblePanel instanceof HTMLElement)) {
      return ["No visible panel"]
    }

    const controls = Array.from(
      visiblePanel.querySelectorAll(
        "button, .panel__meta, .expedition-preview__row, .notice:not(.expedition-preview)",
      ),
    ).flatMap((element) => {
      if (!(element instanceof HTMLElement) || element.offsetParent === null) {
        return []
      }
      const rect = element.getBoundingClientRect()
      if (rect.width <= 0 || rect.height <= 0) {
        return []
      }
      return [
        {
          label: element.textContent?.trim() ?? element.className,
          left: rect.left,
          right: rect.right,
          top: rect.top,
          bottom: rect.bottom,
        },
      ]
    })

    return controls.flatMap((control, index) =>
      controls.slice(index + 1).flatMap((candidate) => {
        const horizontalOverlap =
          Math.min(control.right, candidate.right) - Math.max(control.left, candidate.left)
        const verticalOverlap =
          Math.min(control.bottom, candidate.bottom) - Math.max(control.top, candidate.top)
        if (horizontalOverlap <= 1 || verticalOverlap <= 1) {
          return []
        }
        return [`${control.label} overlaps ${candidate.label}`]
      }),
    )
  })
  expect(defects, `${label} should not overlap progression controls`).toEqual([])
}

async function assertReducedMotionCss(page: Page): Promise<void> {
  const transitionDuration = await page
    .locator(".menu-button")
    .first()
    .evaluate((element) => getComputedStyle(element).transitionDuration)
  expect(transitionDuration).toContain("0.001s")
}
