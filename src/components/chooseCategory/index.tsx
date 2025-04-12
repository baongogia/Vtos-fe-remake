import { Col, Row, Spin } from "antd";
import { BiSolidCategory } from "react-icons/bi";
import { MdManageAccounts } from "react-icons/md";
import "./index.scss";
import { useEffect, useState } from "react";
import { selectAuthLogin } from "@/lib/store/slices/loginSlice";
import { useDispatch, useSelector } from "react-redux";
import { clearShipData } from "@/lib/store/slices/shipDataSlice";
import { clearErrors } from "@/lib/store/slices/validationErrorsSlice";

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
  const dispatch = useDispatch();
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
    dispatch(clearShipData());
    dispatch(clearErrors());
    Object.keys(localStorage).forEach((key) => {
      if (key.startsWith("activeIndex_")) {
        localStorage.removeItem(key);
      }
    });
    localStorage.setItem(`activeIndex_${category}`, "0");
    const storageEvent = new Event("localStorageUpdate");
    window.dispatchEvent(storageEvent);
    const navigate = (url: string) => {
      setTimeout(() => setLoadingModule(null), 2000);
      window.location.href = url;
    };
    switch (module) {
      case "SHIP":
        navigate("/ship");
        break;
      case "CA":
        navigate("/ca");
        break;
      case "OM":
        navigate("/om");
        break;
      case "MC":
        navigate("/mc");
        break;
      case "YARD":
        navigate("/yard");
        break;
      case "CD":
        navigate("/cd");
        break;
      case "BERTH":
        navigate("/berth");
        break;
      case "HIS":
        navigate("/his");
        break;
      case "RP":
        navigate("/rp");
        break;
      case "EDI":
        navigate("/edi");
        break;
      case "SO":
        navigate("/so");
        break;
      case "SA":
        // document.cookie = `_url=/sa/nguoi_dung; expires=Fri, 31 Dec 9999 23:59:59 GMT; path=/; secure; SameSite=Strict`;
        navigate("/sa");
        break;
      default:
        console.log("No matching module");
        setLoadingModule(null);
        return;
    }
  };

  const icon = (module: string) => {
    switch (module) {
      case "SHIP":
        return "🚢";
      case "CA":
        return <BiSolidCategory />;
      case "OM":
        return "📊";
      case "MC":
        return "🛠️";
      case "YARD":
        return "🏗️";
      case "CD":
        return "🔄";
      case "BERTH":
        return "⚓";
      case "HIS":
        return "📜";
      case "RP":
        return "📈";
      case "EDI":
        return "📡";
      case "SO":
        return "📝";
      case "SA":
        return <MdManageAccounts />;
      default:
        return "";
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
            span={12}
            onClick={() => handleClick(module?.moduleCode)}
          >
            <div className="category__name">
              {loadingModule === module?.moduleCode ? (
                <Spin />
              ) : (
                <div style={{ textAlign: "center", lineHeight: "100%" }}>
                  {icon(module?.moduleCode)} {module?.moduleName}
                </div>
              )}
            </div>
          </Col>
        ))}
      </Row>
    </div>
  );
};

export default ChooseCategory;
