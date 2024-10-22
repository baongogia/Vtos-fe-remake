import React from "react";
import { Table } from "antd";
import type { TableProps, TableColumnsType } from "antd";
import { useTranslations } from "next-intl";

interface MyTableProps<T> extends TableProps<T> {
  columns: TableColumnsType<T>;
  dataSource: T[];
  className?: TableProps<T>["className"];
  rowClassName?: (record: T, index: number) => string; // Nhận rowClassName từ props
  components?: TableProps<T>["components"]; // Nhận components cho bảng
  onRowDoubleClick?: (record: T) => void; // Nhận sự kiện onRowDoubleClick
  rowKey?: string | ((record: T) => string); // Nhận rowKey
  pageSize?: number; // Không còn sử dụng cho phân trang, chỉ để tính chiều cao cuộn
}

const Ctable = <T extends object>({
  columns,
  dataSource,
  rowClassName,
  className,
  onRow,
  pageSize = 14, // Số dòng để tính chiều cao cuộn
  components,
  rowKey,
  onRowDoubleClick,
  ...restProps
}: MyTableProps<T>) => {
  const t = useTranslations("Ctable");
  // Tính chiều cao bảng dựa trên pageSize (giả sử mỗi dòng có chiều cao là 55px)
  const rowHeight = 56; // Giả sử mỗi dòng cao 55px
  const tableScroll = {
    y: pageSize * rowHeight, // Tính toán chiều cao cuộn dọc theo số dòng
    x: "max-content", // Cuộn ngang cho tất cả các cột nếu vượt quá màn hình
  };

  return (
    <div className="tableHT">
      <Table<T>
        className={className}
        columns={columns}
        dataSource={dataSource}
        rowClassName={rowClassName} // Áp dụng rowClassName cho từng dòng
        onRow={(record) => ({
          onDoubleClick: () => onRowDoubleClick?.(record), // Xử lý onRowDoubleClick nếu có
          ...onRow?.(record), // Áp dụng thêm sự kiện từ onRow nếu có
        })}
        scroll={tableScroll} // Thiết lập cuộn theo chiều dọc và ngang
        components={components} // Áp dụng custom components cho bảng
        rowKey={rowKey} // Áp dụng rowKey
        pagination={false} // Bỏ phân trang
        {...restProps} // Truyền các props còn lại vào bảng
      />
      {/* Hiển thị số dòng */}
      <div
        className="table-info"
        style={{ textAlign: "right", paddingTop: "12px" }}
      >
        {t("total")}: {dataSource.length}
      </div>
    </div>
  );
};

export default Ctable;
