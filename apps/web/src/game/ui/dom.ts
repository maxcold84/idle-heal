export function clearElement(element: HTMLElement): void {
  element.replaceChildren()
}

export function createElement<K extends keyof HTMLElementTagNameMap>(
  tagName: K,
  className: string,
  text?: string,
): HTMLElementTagNameMap[K] {
  const element = document.createElement(tagName)
  element.className = className
  if (text !== undefined) {
    element.textContent = text
  }
  return element
}

export function createActionButton(input: {
  readonly label: string
  readonly primary?: boolean
  readonly disabled?: boolean
  readonly onClick: () => void
}): HTMLButtonElement {
  const button = createElement(
    "button",
    input.primary === true ? "action-button action-button--primary" : "action-button",
    input.label,
  )
  button.type = "button"
  button.disabled = input.disabled === true
  button.addEventListener("click", input.onClick)
  installButtonFeedback(button)
  return button
}

export function createChoiceButton(input: {
  readonly title: string
  readonly detail: string
  readonly selected: boolean
  readonly onClick: () => void
}): HTMLButtonElement {
  const button = createElement("button", "choice-button")
  button.type = "button"
  button.setAttribute("aria-pressed", input.selected ? "true" : "false")
  const title = createElement("strong", "", input.title)
  const detail = createElement("span", "", input.detail)
  button.append(title, detail)
  button.addEventListener("click", input.onClick)
  installButtonFeedback(button)
  return button
}

export function appendSectionTitle(parent: HTMLElement, title: string, detail: string): void {
  const heading = createElement("h2", "", title)
  const copy = createElement("p", "", detail)
  parent.append(heading, copy)
}

export function setElementVisible(element: HTMLElement, visible: boolean): void {
  element.hidden = !visible
}

export function installButtonFeedback(button: HTMLButtonElement): void {
  button.addEventListener("pointerdown", (event) => {
    if (button.disabled) {
      return
    }
    const rect = button.getBoundingClientRect()
    button.style.setProperty("--tap-x", `${event.clientX - rect.left}px`)
    button.style.setProperty("--tap-y", `${event.clientY - rect.top}px`)
    button.classList.remove("is-tapping")
    window.requestAnimationFrame(() => button.classList.add("is-tapping"))
  })
  button.addEventListener("animationend", () => button.classList.remove("is-tapping"))
}
