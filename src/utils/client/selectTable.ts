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

    // Đặt giá trị ban đầu
    if (params.value) {
      this.select.value = params.value;
    }

    // // Lắng nghe sự kiện khi chọn giá trị mới
    // this.select.addEventListener("change", () => {
    //   if (this.select.value === "") {
    //     // Nếu chọn "Type to add...", hiển thị input để thêm mới
    //     const inputValue = prompt("Enter new value:");
    //     if (inputValue && !params.values.includes(inputValue)) {
    //       const newOption = document.createElement("option");
    //       newOption.value = inputValue;
    //       newOption.text = inputValue;
    //       this.select.appendChild(newOption);
    //       this.select.value = inputValue; // Chọn giá trị mới
    //       params.values.push(inputValue); // Cập nhật danh sách giá trị
    //     }
    //   }
    // });
    // Lắng nghe sự kiện khi chọn giá trị mới
    this.select.addEventListener("change", () => {
      if (params.onValueChange) {
        params.onValueChange(this.select.value); // Gọi callback để lưu state
      }
    });
    this.eGui.appendChild(this.select);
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
