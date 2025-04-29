// DatepickerCellEditor.ts
import { ICellEditorComp } from "ag-grid-community";
import "./style.scss";
export class DatepickerCellEditor implements ICellEditorComp {
  private eInput: HTMLInputElement;

  constructor() {
    this.eInput = document.createElement("input");
    this.eInput.type = "datetime-local"; // Sử dụng datetime-local cho giờ, phút, giây
    this.eInput.value = "2024-10-28T08:13:19.436Z";
    this.eInput.style.width = "100%";
    this.eInput.style.height = "100%";
    this.eInput.style.padding = "12px";
  }

  // Hàm khởi tạo
  init(params: { value: string }): void {
    let value = params.value || "";

    // Kiểm tra và chuyển đổi giá trị sang định dạng ISO nếu cần
    if (value && !this.isValidISO(value)) {
      const date = new Date(value);
      if (!isNaN(date.getTime())) {
        value = date.toISOString(); // Giữ nguyên ISO đầy đủ, bao gồm "Z"
      } else {
        value = ""; // Trả về ngày hiện tại nếu giá trị không hợp lệ
      }
    }

    // Kiểm tra nếu giá trị là hợp lệ và loại bỏ phần "Z" trước khi gán vào input
    // if (value) {
    //   // Lấy phần YYYY-MM-DDTHH:mm từ ISO string
    //   const isoDate = value.slice(0, 19); // Lấy chuỗi từ ký tự đầu tiên đến phút (YYYY-MM-DDTHH:mm)
    //   this.eInput.value = isoDate; // Gán giá trị cho ô input
    // }
    if (value && typeof value === "string") {
      // Lấy phần YYYY-MM-DDTHH:mm từ ISO string
      const isoDate = value.slice(0, 19); // Lấy chuỗi từ ký tự đầu tiên đến phút (YYYY-MM-DDTHH:mm)
      this.eInput.value = isoDate; // Gán giá trị cho ô input
    } else if (!isNaN(Date.parse(value))) {
      // Nếu value là một chuỗi có thể chuyển đổi thành ngày hợp lệ, chuyển đổi sang chuỗi ISO
      const isoDate = new Date(value).toISOString().slice(0, 19);
      this.eInput.value = isoDate;
    } else {
      // Nếu value không hợp lệ, gán giá trị mặc định
      this.eInput.value = "";
    }
  }

  // Kiểm tra xem giá trị có phải là ISO 8601 hay không
  private isValidISO(value: string): boolean {
    const date = new Date(value);
    return !isNaN(date.getTime());
  }

  // Trả về giao diện của cell editor (input)
  getGui(): HTMLInputElement {
    return this.eInput;
  }

  //   // Được gọi khi editor đã được đính kèm vào DOM
  //   afterGuiAttached(): void {
  //     this.eInput.focus();
  //   }

  // Lấy giá trị từ input và trả về dưới dạng ISO 8601
  // Trả về giá trị sau khi chỉnh sửa
  getValue(): string {
    const value = this.eInput.value;
    // Nếu giá trị không hợp lệ, trả về ngày hiện tại
    if (!value) {
      return ""; // Trả về ngày hiện tại nếu không có giá trị
    }
    // return value; // Trả về giá trị hợp lệ (ISO 8601)
    const date = new Date(value);
    return date.toISOString();
  }

  // Hàm xác nhận khi người dùng rời khỏi cell editor
  afterGuiAttached?(): void {
    this.eInput.focus();
  }
  destroy(): void {
    // Dọn dẹp nếu cần
  }

  isPopup(): boolean {
    return true; // Trả về true vì đây là một popup (datepicker)
  }
}



