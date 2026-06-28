import "./styles.css"
import "./game/ui/expedition-preview.css"
import "./game/ui/progression-panels.css"
import "./game/ui/modal-overflow.css"
import "./sync-debug.css"
import { GameApp } from "./game/GameApp"
import { DEFAULT_LANGUAGE, getTranslations } from "./game/i18n"

class MissingElementError extends Error {
  public constructor(id: string) {
    super(`Missing required element: ${id}`)
    this.name = "MissingElementError"
  }
}

const gameRoot = document.getElementById("game-root")
if (gameRoot === null) {
  throw new MissingElementError("game-root")
}

const uiRoot = document.getElementById("ui-root")
if (uiRoot === null) {
  throw new MissingElementError("ui-root")
}

const app = new GameApp(gameRoot, uiRoot)

app.start().catch((error: unknown) => {
  if (error instanceof Error) {
    gameRoot.textContent = `${getTranslations(DEFAULT_LANGUAGE).document.startErrorPrefix}: ${error.message}`
    return
  }
  throw error
})
