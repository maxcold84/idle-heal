import {
  getPocketBaseAuthEmail,
  isPocketBaseAuthenticated,
  loginWithEmail,
  logoutPocketBase,
  registerWithEmail,
  type PocketBaseAuthResult,
  type PocketBaseSyncResult,
} from "../../lib/pocketbase"
import { formatSyncStatus, getTranslations, type SyncDebugStatus } from "../i18n"
import type { GameStore } from "../stores/gameStore"
import type { SaveSystem } from "../systems/SaveSystem"
import { createElement, installButtonFeedback } from "./dom"

export class SyncDebugPanel {
  private readonly root = createElement("details", "debug-panel")
  private readonly status = createElement("p", "debug-panel__status")
  private readonly emailInput = createElement("input", "debug-panel__input")
  private readonly passwordInput = createElement("input", "debug-panel__input")
  private readonly loginButton = this.createButton(() => this.login())
  private readonly registerButton = this.createButton(() => this.register())
  private readonly logoutButton = this.createButton(() => this.logout())
  private readonly syncButton = this.createButton(() => this.syncNow(), true)
  private statusMessage: SyncDebugStatus = { kind: "localReady" }
  private busy = false

  public constructor(
    parent: HTMLElement,
    private readonly store: GameStore,
    private readonly saveSystem: SaveSystem,
  ) {
    const summary = createElement("summary", "debug-panel__summary")
    const form = createElement("div", "debug-panel__form")
    this.emailInput.type = "email"
    this.emailInput.autocomplete = "email"
    this.passwordInput.type = "password"
    this.passwordInput.autocomplete = "current-password"
    form.append(
      this.emailInput,
      this.passwordInput,
      this.loginButton,
      this.registerButton,
      this.logoutButton,
      this.syncButton,
      this.status,
    )
    this.root.append(summary, form)
    parent.append(this.root)
    this.store.subscribe(() => this.render())
  }

  private createButton(onClick: () => void, primary = false): HTMLButtonElement {
    const button = createElement("button", primary ? "debug-panel__button is-primary" : "debug-panel__button")
    button.type = "button"
    button.addEventListener("click", onClick)
    installButtonFeedback(button)
    return button
  }

  private login(): void {
    void this.run(async () => {
      const result = await loginWithEmail(this.authInput())
      return this.describeAuthResult(result)
    })
  }

  private register(): void {
    void this.run(async () => {
      const result = await registerWithEmail(this.authInput())
      return this.describeAuthResult(result)
    })
  }

  private logout(): void {
    const result = logoutPocketBase()
    this.render(this.describeAuthResult(result))
  }

  private syncNow(): void {
    void this.run(async () => {
      const result = await this.saveSystem.syncNow()
      return this.describeSyncResult(result)
    })
  }

  private async run(action: () => Promise<SyncDebugStatus>): Promise<void> {
    this.busy = true
    this.render({ kind: "working" })
    try {
      const status = await action()
      this.render(status)
    } catch (error) {
      if (error instanceof Error) {
        this.render({ kind: "raw", message: error.message })
        return
      }
      throw error
    } finally {
      this.busy = false
      this.updateControls()
    }
  }

  private authInput(): { readonly email: string; readonly password: string } {
    return {
      email: this.emailInput.value.trim(),
      password: this.passwordInput.value,
    }
  }

  private render(status: SyncDebugStatus = this.statusMessage): void {
    this.statusMessage = status
    const text = getTranslations(this.store.getState().language)
    this.root.querySelector("summary")?.replaceChildren(text.sync.summary)
    this.emailInput.placeholder = text.sync.emailPlaceholder
    this.passwordInput.placeholder = text.sync.passwordPlaceholder
    this.loginButton.textContent = text.sync.login
    this.registerButton.textContent = text.sync.register
    this.logoutButton.textContent = text.sync.logout
    this.syncButton.textContent = text.sync.sync
    const email = getPocketBaseAuthEmail()
    const authLabel = isPocketBaseAuthenticated()
      ? `${text.sync.loggedInPrefix}${email === null ? "" : `: ${email}`}`
      : text.sync.offline
    this.status.textContent = `${authLabel}. ${formatSyncStatus(this.store.getState().language, status)}`
    this.updateControls()
  }

  private updateControls(): void {
    const authenticated = isPocketBaseAuthenticated()
    this.loginButton.disabled = this.busy
    this.registerButton.disabled = this.busy
    this.logoutButton.disabled = this.busy || !authenticated
    this.syncButton.disabled = this.busy || !authenticated
  }

  private describeAuthResult(result: PocketBaseAuthResult): SyncDebugStatus {
    switch (result.kind) {
      case "authenticated":
        this.passwordInput.value = ""
        return { kind: "accountReady" }
      case "logged-out":
        return { kind: "loggedOut" }
      case "failed":
        return { kind: "raw", message: result.reason }
    }
  }

  private describeSyncResult(result: PocketBaseSyncResult): SyncDebugStatus {
    switch (result.kind) {
      case "saved":
        return { kind: "savedToCloud" }
      case "loaded":
        return { kind: "loadedCloudSave" }
      case "synced":
        return result.currencyMerged
          ? { kind: "mergedCloseSaves" }
          : { kind: "syncedFrom", source: result.source }
      case "skipped":
      case "failed":
        return { kind: "raw", message: result.reason }
    }
  }
}
