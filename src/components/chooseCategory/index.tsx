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
        document.cookie = "_url=/ship; path=/;";
        window.location.href = "/ship";
        break;
      case "CA":
        document.cookie = "_url=/ca; path=/;";
        window.location.href = "/ca";
        break;
      case "OM":
        document.cookie = "_url=/om; path=/;";
        window.location.href = "/om";
        break;
      case "MC":
        document.cookie = "_url=/mc; path=/;";
        window.location.href = "/mc";
        break;
      case "YARD":
        document.cookie = "_url=/yard; path=/;";
        window.location.href = "/yard";
        break;
      case "CD":
        document.cookie = "_url=/cd; path=/;";
        window.location.href = "/cd";
        break;
      case "BERTH":
        document.cookie = "_url=/berth; path=/;";
        window.location.href = "/berth";
        break;
      case "HIS":
        document.cookie = "_url=/his; path=/;";
        window.location.href = "/his";
        break;
      case "RP":
        document.cookie = "_url=/rp; path=/;";
        window.location.href = "/rp";
        break;
      case "EDI":
        document.cookie = "_url=/edi; path=/;";
        window.location.href = "/edi";
        break;
      case "SA":
        document.cookie = "_url=/sa/nguoi_dung; path=/;";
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
