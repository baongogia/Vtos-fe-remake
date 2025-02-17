/* eslint-disable @typescript-eslint/no-explicit-any */
export class CheckboxCellEditor {
  private eGui!: HTMLElement;
  private checkbox!: HTMLInputElement;

  init(params: any): void {
    this.eGui = document.createElement("div");
    this.eGui.style.display = "flex";
    this.eGui.style.alignItems = "center";
    this.eGui.style.height = "100%";
    this.eGui.style.padding = "0 10px";

    // Create checkbox
    this.checkbox = document.createElement("input");
    this.checkbox.type = "checkbox";
    this.checkbox.style.width = "16px";
    this.checkbox.style.height = "16px";
    this.checkbox.style.cursor = "pointer";

    // Set initial value
    this.checkbox.checked = params.value === true;

    // Listen for changes
    this.checkbox.addEventListener("change", () => {
      if (params.onValueChange) {
        params.onValueChange(this.checkbox.checked);
      }
    });

    // Add checkbox to container
    this.eGui.appendChild(this.checkbox);
  }

  getGui(): HTMLElement {
    return this.eGui;
  }

  getValue(): boolean {
    return this.checkbox.checked;
  }

  destroy(): void {
    this.checkbox.removeEventListener("change", () => {});
  }

  isPopup(): boolean {
    return false;
  }
}