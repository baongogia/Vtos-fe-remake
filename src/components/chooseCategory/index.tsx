import { Col, Row, Spin } from "antd";
import "./index.scss";
import { useState } from "react";

interface Module {
  module_code: string;
  module_name: string;
}
const listModule: Module[] = JSON.parse(
  `[{\"module_code\": \"CA\", \"module_name\": \"Category\"},{\"module_code\": \"OM\", \"module_name\": \"Operation Management\"},
  {\"module_code\": \"MC\", \"module_name\": \"Monitoring and Control\"},{\"module_code\": \"YARD\", \"module_name\": \"Yard Planning\"},
   {\"module_code\": \"SHIP\", \"module_name\": \"Ship Planning\"},{\"module_code\": \"CD\", \"module_name\": \"Change Data\"},{\"module_code\": \"BERTH\",
    \"module_name\": \"Berth Planning\"}, {\"module_code\": \"HIS\", \"module_name\": \"His Viewer\"},{\"module_code\": \"RP\", \"module_name\": \"Statistical Report\"},
    {\"module_code\": \"EDI\", \"module_name\": \"Electronic Data Interchange\"}, {\"module_code\": \"SA\", \"module_name\": \"System Administrators\"}]`
);

// Hàm xóa cookie
const deleteCookie = (cookieName: string) => {
  document.cookie = `${cookieName}=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;`;
};

const ChooseCategory = () => {
  const [loadingModule, setLoadingModule] = useState<string | null>(null);
  // Hàm điều hướng và xử lý loading
  const handleClick = async (module: string) => {
    setLoadingModule(module);
    const category = localStorage.getItem("selectedMenuItem");
    deleteCookie("submodule");
    localStorage.removeItem("selectedMenuItem");
    localStorage.removeItem("siderCollapsed");
    localStorage.removeItem("selectedData");
    localStorage.removeItem("categoriesData");
    Object.keys(localStorage).forEach((key) => {
      if (key.startsWith("activeIndex_")) {
        localStorage.removeItem(key);
      }
    });
    localStorage.setItem(`activeIndex_${category}`, "0");
    const storageEvent = new Event("localStorageUpdate");
    window.dispatchEvent(storageEvent);
    switch (module) {
      case "SHIP":
        window.location.href = "/ship/thiet_lap_quy_luat";
        break;
      case "CA":
        window.location.href = "/ca/danh_muc_chung/khach_hang";
        break;
      case "OM":
        window.location.href = "/om/hang_nhap/luoc_khai_hang_hoa";
        break;
      case "MC":
        window.location.href = "/mc/bai/cong_viec_tai_bai";
        break;
      case "YARD":
        window.location.href = "/yard/dinh_nghia/dinh_nghia_bai";
        break;
      case "CD":
        window.location.href = "/cd/thay_doi/thay_doi_cong_viec_cong";
        break;
      case "BERTH":
        window.location.href = "/berth/dinh_nghia/danh_sach_ben";
        break;
      case "HIS":
        window.location.href = "/his/hien_thi_lich_su/cong";
        break;
      case "RP":
        window.location.href = "/rp/bai/thong_ke_ton_bai";
        break;
      case "EDI":
        window.location.href = "/edi/he_thong/cau_hinh_edi";
        break;
      case "SA":
        window.location.href = "/sa/nguoi_dung";
        break;
      default:
        console.log("No matching module");
        setLoadingModule(null);
        return;
    }
  };
  return (
    <div className="category">
      <Row gutter={20}>
        {listModule.map((module, index: number) => (
          <Col
            key={index}
            span={index === listModule.length - 1 ? 24 : 12}
            onClick={() => handleClick(module.module_code)}
          >
            <div className="category__name">
              {loadingModule === module.module_code ? (
                <Spin />
              ) : (
                module.module_name
              )}
            </div>
          </Col>
        ))}
      </Row>
    </div>
  );
};

export default ChooseCategory;
