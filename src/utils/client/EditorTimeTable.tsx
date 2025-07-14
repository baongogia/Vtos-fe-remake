// TimePickerCellEditor.ts
// import { ICellEditorComp } from "ag-grid-community";
import { ICellEditorComp } from "@ag-grid-community/core";
import "./style.scss";

export class TimePickerCellEditor implements ICellEditorComp {
  private eInput: HTMLInputElement;

  constructor() {
    this.eInput = document.createElement("input");
    this.eInput.type = "time"; // ✅ CHỈ chọn giờ
    this.eInput.step = "1"; // ✅ Cho phép chọn giây (HH:mm:ss)
    this.eInput.style.width = "100%";
    this.eInput.style.height = "100%";
    this.eInput.style.padding = "12px";
  }

  init(params: { value: string }): void {
    const value = params.value || "";

    // Nếu là ISO hoặc định dạng có thể parse được
    const date = new Date(value);
    if (!isNaN(date.getTime())) {
      const hours = String(date.getHours()).padStart(2, "0");
      const minutes = String(date.getMinutes()).padStart(2, "0");
      const seconds = String(date.getSeconds()).padStart(2, "0");
      this.eInput.value = `${hours}:${minutes}:${seconds}`;
    } else if (/^\d{2}:\d{2}(:\d{2})?$/.test(value)) {
      // Nếu value đã đúng định dạng HH:mm hoặc HH:mm:ss
      this.eInput.value = value;
    } else {
      this.eInput.value = "00:00:00";
    }
  }

  getGui(): HTMLInputElement {
    return this.eInput;
  }

  getValue(): string {
    return this.eInput.value || "00:00:00"; // Trả về HH:mm:ss
  }

  afterGuiAttached(): void {
    this.eInput.focus();
  }

  destroy(): void {
    // Clean up nếu cần
  }

  isPopup(): boolean {
    return true;
  }
}
