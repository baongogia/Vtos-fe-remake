import { ICellEditorComp, ICellEditorParams } from "ag-grid-community";
import "./style.scss";

export class CheckboxCellEditor implements ICellEditorComp {
  private eInput: HTMLInputElement;

  constructor() {
    this.eInput = document.createElement("input");
    this.eInput.type = "checkbox";
    this.eInput.style.width = "20px";
    this.eInput.style.height = "20px";
  }

  // Nhận giá trị từ grid
  init(params: ICellEditorParams): void {
    this.eInput.checked = Boolean(params.value);
  }

  // Trả về checkbox để hiển thị
  getGui(): HTMLInputElement {
    return this.eInput;
  }

  // Trả về giá trị true/false sau khi chỉnh sửa
  getValue(): boolean {
    return this.eInput.checked;
  }

  // Focus vào checkbox khi editor xuất hiện
  afterGuiAttached?(): void {
    this.eInput.focus();
  }

  // Không cần popup, vì checkbox hiển thị trực tiếp trong cell
  isPopup(): boolean {
    return false;
  }
}
