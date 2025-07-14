// import { ICellRendererComp, ICellRendererParams } from "ag-grid-community";

import {
  ICellRendererComp,
  ICellRendererParams,
} from "@ag-grid-community/core";

export class CheckboxCellRenderer implements ICellRendererComp {
  private eCheckbox!: HTMLInputElement;

  init(params: ICellRendererParams): void {
    this.eCheckbox = document.createElement("input");
    this.eCheckbox.type = "checkbox";
    this.eCheckbox.checked = Boolean(params.value);
    this.eCheckbox.disabled = false;
  }

  getGui(): HTMLElement {
    return this.eCheckbox;
  }

  refresh(params: ICellRendererParams): boolean {
    this.eCheckbox.checked = Boolean(params.value);
    return true;
  }

  destroy(): void {}
}
