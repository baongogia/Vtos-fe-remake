/* eslint-disable @typescript-eslint/no-explicit-any */
export class SearchableSelectCellEditor {
  private eGui!: HTMLElement;
  private select!: HTMLSelectElement;
  private input!: HTMLInputElement;

  init(params: any): void {
    this.eGui = document.createElement("div");
    this.eGui.style.width = "100%";
    this.eGui.style.height = "100%";

    // Tạo dropdown (select)
    this.select = document.createElement("select");
    this.select.style.width = "100%";
    this.select.style.height = "100%";
    this.select.style.padding = "0 8px";
    this.select.style.boxSizing = "border-box";
    this.select.style.border = "none";
    this.select.style.outline = "none";
    this.select.style.background = "transparent";

    // Kiểm tra kiểu dữ liệu của values
    const isObjectArray =
      Array.isArray(params.values) && typeof params.values[0] === "object";
    const values = params.values;

    // Thêm tùy chọn rỗng
    const emptyOption = document.createElement("option");
    emptyOption.value = "";
    emptyOption.text = ""; // Hiển thị trống
    this.select.appendChild(emptyOption);

    // Thêm các giá trị vào select
    values.forEach((item: any) => {
      const option = document.createElement("option");
      if (isObjectArray) {
        option.value = item.value;
        option.text = item.label;
      } else {
        option.value = item;
        option.text = item;
      }
      this.select.appendChild(option);
    });

    // Kiểm tra nếu cho phép thêm option mới
    if (params.allowAddOption) {
      const addNewOption = document.createElement("option");
      addNewOption.value = "";
      addNewOption.text = "Thêm mới...";
      this.select.appendChild(addNewOption);
    }

    // Đặt giá trị ban đầu
    if (params.value) {
      this.select.value = params.value;
    }

    // Lắng nghe sự kiện thay đổi dropdown
    this.select.addEventListener("change", () => {
      if (this.select.value === "" && params.allowAddOption) {
        this.createInlineInput(params, isObjectArray);
      } else if (params.onValueChange) {
        params.onValueChange(this.select.value); // Gọi callback để lưu state
      }
    });

    this.eGui.appendChild(this.select);
  }

  // Tạo input inline để nhập giá trị mới
  private createInlineInput(params: any, isObjectArray: boolean): void {
    // Ẩn dropdown tạm thời
    this.select.style.display = "none";

    // Tạo input
    this.input = document.createElement("input");
    this.input.type = "text";
    this.input.style.width = "100%";
    this.input.style.height = "100%";
    this.input.style.padding = "0 8px";
    this.input.style.boxSizing = "border-box";
    this.input.placeholder = "Nhập giá trị ...";
    this.eGui.appendChild(this.input);

    // Lắng nghe khi người dùng nhấn Enter
    const handleInputKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Enter") {
        const newLabel = this.input.value.trim();
        if (newLabel) {
          let newValue;

          if (isObjectArray) {
            // Nếu là object array, tạo value từ chữ cái đầu
            newValue = newLabel
              .split(" ")
              .map((word) => word[0].toUpperCase())
              .join("");
          } else {
            // Nếu chỉ có value, dùng label làm value luôn
            newValue = newLabel;
          }

          // Tạo option mới
          const newOption = document.createElement("option");
          newOption.value = newValue;
          newOption.text = newLabel;
          this.select.insertBefore(newOption, this.select.lastChild);

          // Tự động chọn giá trị vừa thêm
          this.select.value = newValue;

          // Thêm vào params.values nếu cần
          if (isObjectArray && params.values) {
            params.values.push({ label: newLabel, value: newValue });
          } else if (params.values) {
            params.values.push(newValue);
          }

          // Gọi callback để cập nhật giá trị
          if (params.onValueChange) {
            params.onValueChange(newValue);
          }
        }

        // Xóa input và hiển thị lại dropdown
        this.cleanupInput();
      } else if (event.key === "Escape") {
        // Hủy thêm mới khi nhấn Escape
        this.cleanupInput();
        this.select.value = ""; // Quay lại trạng thái trước đó
      }
    };

    this.input.addEventListener("keydown", handleInputKeyDown);
    this.input.focus(); // Đặt focus vào input để người dùng có thể nhập ngay
  }

  // Dọn dẹp input inline
  private cleanupInput(): void {
    if (this.input) {
      this.eGui.removeChild(this.input);
      this.select.style.display = "block";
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
    if (this.input) {
      this.input.removeEventListener("keydown", () => {});
    }
  }

  isPopup(): boolean {
    return false; // Không cần popup
  }
}
