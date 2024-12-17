import { Col, Row, Spin } from "antd";
import "./index.scss";
import { useEffect, useState } from "react";
import { selectAuthLogin } from "@/lib/store/slices/loginSlice";
import { useSelector } from "react-redux";

interface Module {
  moduleCode: string;
  moduleName: string;
}
// const listModule: Module[] = JSON.parse(
//   `[{\"module_code\": \"CA\", \"module_name\": \"Category\"},{\"module_code\": \"OM\", \"module_name\": \"Operation Management\"},
//   {\"module_code\": \"MC\", \"module_name\": \"Monitoring and Control\"},{\"module_code\": \"YARD\", \"module_name\": \"Yard Planning\"},
//    {\"module_code\": \"SHIP\", \"module_name\": \"Ship Planning\"},{\"module_code\": \"CD\", \"module_name\": \"Change Data\"},{\"module_code\": \"BERTH\",
//     \"module_name\": \"Berth Planning\"}, {\"module_code\": \"HIS\", \"module_name\": \"His Viewer\"},{\"module_code\": \"RP\", \"module_name\": \"Statistical Report\"},
//     {\"module_code\": \"EDI\", \"module_name\": \"Electronic Data Interchange\"}, {\"module_code\": \"SA\", \"module_name\": \"System Administrators\"}]`
// );

// Hàm xóa cookie
const deleteCookie = (cookieName: string) => {
  document.cookie = `${cookieName}=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;`;
};

const ChooseCategory = () => {
  const [loadingModule, setLoadingModule] = useState<string | null>(null);

  // Hàm điều hướng và xử lý loading
  const { listModule } = useSelector(selectAuthLogin);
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
        window.location.href = "/ship";
        break;
      case "CA":
        window.location.href = "/ca";
        break;
      case "OM":
        window.location.href = "/om";
        break;
      case "MC":
        window.location.href = "/mc";
        break;
      case "YARD":
        window.location.href = "/yard";
        break;
      case "CD":
        window.location.href = "/cd";
        break;
      case "BERTH":
        window.location.href = "/berth";
        break;
      case "HIS":
        window.location.href = "/his";
        break;
      case "RP":
        window.location.href = "/rp";
        break;
      case "EDI":
        window.location.href = "/edi";
        break;
      case "SA":
        document.cookie = `_url=/sa/nguoi_dung; expires=Fri, 31 Dec 9999 23:59:59 GMT; path=/; secure; SameSite=Strict`;
        window.location.href = "/sa/nguoi_dung";
        break;
      default:
        console.log("No matching module");
        setLoadingModule(null);
        return;
    }
  };

  useEffect(() => {
    setLoadingModule(null);
  }, []);

  return (
    <div className="category">
      <Row gutter={20}>
        {listModule?.map((module: Module, index: number) => (
          <Col
            key={index}
            span={index === listModule.length - 1 ? 24 : 12}
            onClick={() => handleClick(module.moduleCode)}
          >
            <div className="category__name">
              {loadingModule === module?.moduleCode ? (
                <Spin />
              ) : (
                module?.moduleName
              )}
            </div>
          </Col>
        ))}
      </Row>
    </div>
  );
};

export default ChooseCategory;
