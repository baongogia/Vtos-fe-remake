/* eslint-disable @typescript-eslint/no-explicit-any */
export class SearchableSelectCellEditor {
  private eGui!: HTMLElement;
  private select!: HTMLSelectElement;

  init(params: any): void {
    this.eGui = document.createElement("div");

    // Tạo dropdown (select) duy nhất
    this.select = document.createElement("select");
    this.select.style.width = "100%";
    this.select.style.height = "100%";
    this.select.style.padding = "18px";

    // Xử lý danh sách giá trị
    const isObjectArray =
      Array.isArray(params.values) && typeof params.values[0] === "object";
    const values = isObjectArray
      ? (params.values as { label: string; value: string }[])
      : (params.values as string[]);

    // Thêm tùy chọn rỗng
    const emptyOption = document.createElement("option");
    emptyOption.value = "";
    emptyOption.text = ""; // Hiển thị trống
    this.select.appendChild(emptyOption);
    // Tạo option "Type to add..." (dùng như một ô nhập tạm thời)
    const inputOption = document.createElement("option");
    inputOption.value = "";
    inputOption.text = "Type to add...";
    inputOption.disabled = true; // Không cho chọn
    inputOption.hidden = true; // Không hiển thị trong dropdown
    this.select.appendChild(inputOption);

    // Thêm các giá trị vào select
    values.forEach((item) => {
      const option = document.createElement("option");
      if (isObjectArray) {
        option.value = (item as { label: string; value: string }).value;
        option.text = (item as { label: string; value: string }).label;
      } else {
        option.value = item as string;
        option.text = item as string;
      }
      this.select.appendChild(option);
    });
    // Thêm option "Type to add..."
    // Kiểm tra nếu cho phép thêm option mới
    if (params.allowAddOption) {
      // Thêm option "Type to add..."
      const addNewOption = document.createElement("option");
      addNewOption.value = "add-new";
      addNewOption.text = "Type to add...";
      this.select.appendChild(addNewOption);
    }

    // Đặt giá trị ban đầu
    if (params.value) {
      this.select.value = params.value;
    }
    // Lắng nghe sự kiện thay đổi dropdown
    this.select.addEventListener("change", () => {
      if (this.select.value === "add-new" && params.allowAddOption) {
        this.handleAddNewOption(params, isObjectArray);
      } else if (params.onValueChange) {
        params.onValueChange(this.select.value); // Gọi callback để lưu state
      }
    });

    this.eGui.appendChild(this.select);
  }
  // Hiển thị prompt để thêm option mới
  // Xử lý thêm option mới
  private handleAddNewOption(params: any, isObjectArray: boolean): void {
    const newLabel = prompt("Enter a label for the new option:");
    if (newLabel && newLabel.trim() !== "") {
      // Tự động tạo value từ chữ cái đầu
      const newValue = newLabel
        .trim()
        .split(" ")
        .map((word) => word[0].toUpperCase())
        .join("");

      // Tạo option mới
      const newOption = document.createElement("option");
      newOption.value = newValue;
      newOption.text = newLabel.trim();
      this.select.insertBefore(newOption, this.select.lastChild);

      // Tự động chọn giá trị vừa thêm
      this.select.value = newValue;

      // Thêm vào params.values nếu cần
      if (isObjectArray && params.values) {
        params.values.push({ label: newLabel.trim(), value: newValue });
      } else if (params.values) {
        params.values.push(newValue);
      }

      // Gọi callback để cập nhật giá trị
      if (params.onValueChange) {
        params.onValueChange(newValue);
      }
    } else {
      // Quay lại giá trị trước đó nếu không thêm mới
      this.select.value = params.value || "";
    }
  }
  getGui(): HTMLElement {
    return this.eGui;
  }

  getValue(): string {
    return this.select.value;
  }

  destroy(): void {
    this.select.removeEventListener("change", () => {});
  }

  isPopup(): boolean {
    return false; // Không cần popup
  }
}
