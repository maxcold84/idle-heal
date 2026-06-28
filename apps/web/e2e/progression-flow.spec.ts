import { expect, type Page, test } from "playwright/test"
import type { ActiveExpedition, PersistedGameState } from "../src/game/stores/gameStore"

const SAVE_KEY = "cat-undersea-expedition-save-v1"
const DESKTOP_SCREENSHOT = "../../.omo/evidence/task-12-catsnsoup-desktop.png"
const MOBILE_SCREENSHOT = "../../.omo/evidence/task-12-catsnsoup-mobile.png"
const LEGACY_SCREENSHOT = "../../.omo/evidence/task-12-legacy-migration.png"

type LegacySaveFixture = Pick<PersistedGameState, "shellCoins" | "researchPoints" | "aquariumLevel" | "discoveredCreatureKeys" | "ownedCatKeys" | "ownedEquipmentKeys" | "activeExpedition" | "lastSavedAt" | "reducedMotion" | "language">
type ProgressionMenuLabel = "원정" | "고양이" | "장비" | "수족관" | "도감"

const PANEL_HEADINGS = {
  원정: "원정",
  고양이: "고양이 탐험대",
  장비: "장비",
  수족관: "수족관",
  도감: "생물 도감",
} as const satisfies Record<ProgressionMenuLabel, string>

test("full progression flow persists after reload", async ({ page }) => {
  const consoleErrors = collectConsoleErrors(page)
  await page.addInitScript(() => {
    Math.random = () => 0
  })
  await installStorageClear(page, "task12-fresh-clear")

  await page.setViewportSize({ width: 1280, height: 800 })
  await page.goto("/")
  await expect(page.locator("#game-root")).toBeAttached()
  await expect(page.locator(".hud")).toContainText("조개")
  await expect(page.locator(".hud")).toContainText("80")

  const now = Date.now()
  await loadSeededSave(page, makeBaseSave(now, { shellCoins: 120, researchPoints: 12 }), "task12-stipend-save")

  await selectMenu(page, "고양이")
  await page.getByRole("button", { name: /훈련 나로/ }).click()
  await expect(page.getByRole("button", { name: /나로 \/ 레벨 2/ })).toBeVisible()

  await selectMenu(page, "장비")
  await page.getByRole("button", { name: "강화", exact: true }).first().click()
  await expect(page.getByRole("button", { name: /초보 잠수복 \/ Lv\. 2/ })).toBeVisible()

  await selectMenu(page, "원정")
  await page.getByRole("button", { name: "원정 시작", exact: true }).click()
  await expect(page.getByText("원정이 진행 중이에요.")).toBeVisible()

  await loadSeededSave(page, makeCompletedExpeditionSave(Date.now()), "task12-completed-expedition")
  await dismissOfflineRewardIfVisible(page)
  await page.getByRole("button", { name: "원정 완료", exact: true }).click()
  await expect(page.getByRole("dialog")).toBeVisible()
  await expect(page.getByRole("dialog")).toContainText("생물 3종 발견")
  await page.getByRole("dialog").getByRole("button", { name: "보상 받기", exact: true }).click()
  await expect(page.getByRole("dialog")).toContainText("수령 완료")
  await scrollDiscoveryModalToActions(page)
  await page.getByRole("button", { name: "도감 열기", exact: true }).click()

  await selectMenu(page, "수족관")
  await page.getByRole("button", { name: /구매 \/ 45 조개/ }).click()
  const pearlBubbleCard = page.locator(".panel__stack").filter({ hasText: "진주 방울" })
  await pearlBubbleCard.getByRole("button", { name: "배치: 앞 왼쪽", exact: true }).click()
  await expect(pearlBubbleCard.getByRole("button", { name: "해제: 앞 왼쪽", exact: true })).toBeVisible()
  await page.getByRole("button", { name: "보상 받기 / 조개 25 / 연구 2", exact: true }).click()
  const cozyEventCard = page.locator(".panel__stack").filter({ hasText: "포근한 수조 모서리" })
  await expect(cozyEventCard).toBeVisible()
  await expect(cozyEventCard.getByRole("button", { name: "수령 완료", exact: true })).toBeVisible()

  await persistCurrentState(page)
  await page.reload()
  await selectMenu(page, "수족관")
  await expect(page.locator(".panel__stack").filter({ hasText: "진주 방울" }).getByRole("button", { name: "해제: 앞 왼쪽", exact: true })).toBeVisible()
  await expect(page.locator(".panel__stack").filter({ hasText: "포근한 수조 모서리" }).getByRole("button", { name: "수령 완료", exact: true })).toBeVisible()
  await expect(await readRawSave(page)).toContain('"cozy-tank-corner":{"progress":1,"claimed":true}')

  await page.screenshot({ path: DESKTOP_SCREENSHOT, fullPage: true })
  await page.setViewportSize({ width: 375, height: 812 })
  await expectNoHorizontalOverflow(page)
  await page.screenshot({ path: MOBILE_SCREENSHOT, fullPage: true })
  expect(consoleErrors).toEqual([])
})

test("legacy save missing progression fields migrates in browser storage", async ({ page }) => {
  const consoleErrors = collectConsoleErrors(page)
  const now = Date.now()
  await installStorageSeed(page, makeLegacySave(now), "task12-legacy-save")
  await page.goto("/")

  await expect(page.locator("#game-root")).toBeAttached()
  await selectMenu(page, "고양이")
  const naroCard = page.getByRole("button", { name: /나로 \/ 레벨 1/ })
  await expect(naroCard).toBeVisible()
  await expect(naroCard).toContainText("친밀도 0/100")

  await selectMenu(page, "장비")
  await expect(page.getByRole("button", { name: /초보 잠수복 \/ Lv\. 1/ })).toBeVisible()

  await selectMenu(page, "수족관")
  await expect(page.getByText("첫 산호 순찰")).toBeVisible()
  await expect(page.getByText("0 / 2 진행중")).toBeVisible()

  const rawSave = await readRawSave(page)
  expect(rawSave).toContain('"catProgress"')
  expect(rawSave).toContain('"equipmentLevels"')
  expect(rawSave).toContain('"localEventProgress"')
  expect(rawSave).toContain('"ownedDecorationKeys":[]')
  await page.screenshot({ path: LEGACY_SCREENSHOT, fullPage: true })
  expect(consoleErrors).toEqual([])
})

function collectConsoleErrors(page: Page): string[] {
  const errors: string[] = []
  page.on("console", (message) => {
    if (message.type() === "error") {
      errors.push(message.text())
    }
  })
  return errors
}

async function selectMenu(page: Page, label: ProgressionMenuLabel): Promise<void> {
  const menuButton = page.locator(".bottom-menu").getByRole("button", { name: label, exact: true })
  await menuButton.click()
  await expect(menuButton).toHaveAttribute("aria-pressed", "true")
  const activePanel = page.locator(".panel:not([hidden])")
  await expect(activePanel.getByRole("heading", { name: PANEL_HEADINGS[label], exact: true })).toBeVisible()
}

async function persistCurrentState(page: Page): Promise<void> {
  await page.evaluate(() => {
    window.dispatchEvent(new Event("beforeunload"))
  })
}

async function readRawSave(page: Page): Promise<string> {
  const raw = await page.evaluate((key) => window.localStorage.getItem(key), SAVE_KEY)
  expect(raw).not.toBeNull()
  return raw ?? ""
}

async function expectNoHorizontalOverflow(page: Page): Promise<void> {
  const overflowing = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth)
  expect(overflowing).toBe(false)
}

async function dismissOfflineRewardIfVisible(page: Page): Promise<void> {
  const modal = page.locator(".offline-modal:not([hidden])")
  if (await modal.isVisible()) {
    await modal.getByRole("button", { name: "받기", exact: true }).click()
  }
}

async function scrollDiscoveryModalToActions(page: Page): Promise<void> {
  await page.locator(".discovery-modal__card").evaluate((element) => {
    element.scrollTop = element.scrollHeight
  })
}

async function installStorageClear(page: Page, seedName: string): Promise<void> {
  await page.addInitScript((flagKey) => {
    if (window.sessionStorage.getItem(flagKey) === "applied") {
      return
    }
    window.localStorage.clear()
    window.sessionStorage.setItem(flagKey, "applied")
  }, seedName)
}

async function loadSeededSave(
  page: Page,
  save: PersistedGameState | LegacySaveFixture,
  seedName: string,
): Promise<void> {
  await installStorageSeed(page, save, seedName)
  await page.reload()
  await expect(page.locator("#game-root")).toBeAttached()
}

async function installStorageSeed(
  page: Page,
  save: PersistedGameState | LegacySaveFixture,
  seedName: string,
): Promise<void> {
  await page.addInitScript(
    ({ flagKey, key, value }) => {
      if (window.sessionStorage.getItem(flagKey) === "applied") {
        return
      }
      window.localStorage.clear()
      window.localStorage.setItem(key, value)
      window.sessionStorage.setItem(flagKey, "applied")
    },
    { flagKey: seedName, key: SAVE_KEY, value: JSON.stringify(save) },
  )
}

function makeBaseSave(
  now: number,
  overrides: Pick<PersistedGameState, "shellCoins" | "researchPoints">,
): PersistedGameState {
  return {
    shellCoins: overrides.shellCoins,
    researchPoints: overrides.researchPoints,
    aquariumLevel: 1,
    discoveredCreatureKeys: [],
    ownedCatKeys: ["naro", "momo", "bibi"],
    catProgress: {
      naro: { level: 1, affection: 0 },
      momo: { level: 1, affection: 0 },
      bibi: { level: 1, affection: 0 },
    },
    ownedEquipmentKeys: ["beginner-diving-suit", "small-oxygen-tank", "underwater-camera"],
    equipmentLevels: {
      "beginner-diving-suit": 1,
      "small-oxygen-tank": 1,
      "underwater-camera": 1,
    },
    ownedDecorationKeys: [],
    placedDecorations: [],
    claimedMilestoneKeys: [],
    localEventProgress: {
      "first-coral-patrol": { progress: 0, claimed: false },
      "curious-diver-training": { progress: 0, claimed: false },
      "cozy-tank-corner": { progress: 0, claimed: false },
      "first-milestone-claim": { progress: 0, claimed: false },
    },
    activeExpedition: null,
    lastSavedAt: now,
    updatedAt: now,
    lastCalculatedAt: now,
    reducedMotion: false,
    language: "ko",
  }
}

function makeCompletedExpeditionSave(now: number): PersistedGameState {
  const completedExpedition: ActiveExpedition = {
    id: "qa-complete-coral",
    catKey: "naro",
    biomeKey: "shallow-coral-reef",
    equipmentKeys: ["beginner-diving-suit", "small-oxygen-tank"],
    startedAt: now - 60_000,
    durationSeconds: 1,
    completed: true,
  }
  return {
    ...makeBaseSave(now, { shellCoins: 90, researchPoints: 0 }),
    discoveredCreatureKeys: ["tiny-stripe-fish", "blue-dot-shrimp"],
    catProgress: {
      naro: { level: 2, affection: 5 },
      momo: { level: 1, affection: 0 },
      bibi: { level: 1, affection: 0 },
    },
    equipmentLevels: {
      "beginner-diving-suit": 2,
      "small-oxygen-tank": 1,
      "underwater-camera": 1,
    },
    localEventProgress: {
      "first-coral-patrol": { progress: 1, claimed: false },
      "curious-diver-training": { progress: 1, claimed: false },
      "cozy-tank-corner": { progress: 0, claimed: false },
      "first-milestone-claim": { progress: 0, claimed: false },
    },
    activeExpedition: completedExpedition,
  }
}

function makeLegacySave(now: number): LegacySaveFixture {
  return {
    shellCoins: 88,
    researchPoints: 6,
    aquariumLevel: 2,
    discoveredCreatureKeys: ["tiny-stripe-fish"],
    ownedCatKeys: ["naro", "momo", "bibi"],
    ownedEquipmentKeys: ["beginner-diving-suit", "small-oxygen-tank", "underwater-camera"],
    activeExpedition: null,
    lastSavedAt: now,
    reducedMotion: true,
    language: "ko",
  }
}
