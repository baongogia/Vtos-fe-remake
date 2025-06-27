import { Col, Row, Spin } from "antd";
import { BiSolidCategory } from "react-icons/bi";
import { MdManageAccounts } from "react-icons/md";
import {
  FaTools,
  FaShip,
  FaExchangeAlt,
  FaAnchor,
  FaScroll,
  FaChartLine,
  FaSatelliteDish,
  FaClipboard,
} from "react-icons/fa";
import { GiFactory } from "react-icons/gi";
import "./index.scss";
import { useCallback, useEffect, useState } from "react";
import { selectAuthLogin } from "@/lib/store/slices/loginSlice";
import { useDispatch, useSelector } from "react-redux";
import { clearShipData } from "@/lib/store/slices/shipDataSlice";
import { clearErrors } from "@/lib/store/slices/validationErrorsSlice";

interface Module {
  moduleCode: string;
  moduleName: string;
}

const deleteCookie = (cookieName: string) => {
  document.cookie = `${cookieName}=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;`;
};

const ChooseCategory = () => {
  const [loadingModule, setLoadingModule] = useState<string | null>(null);
  const [activeModule, setActiveModule] = useState<string | null>(null);
  const dispatch = useDispatch();
  const { listModule } = useSelector(selectAuthLogin);

  const detectCurrentModule = useCallback(() => {
    const pathname = window.location.pathname;
    if (pathname.startsWith("/ship")) return "SHIP";
    if (pathname.startsWith("/ca")) return "CA";
    if (pathname.startsWith("/om")) return "OM";
    if (pathname.startsWith("/mc")) return "MC";
    if (pathname.startsWith("/yard")) return "YARD";
    if (pathname.startsWith("/cd")) return "CD";
    if (pathname.startsWith("/berth")) return "BERTH";
    if (pathname.startsWith("/his")) return "HIS";
    if (pathname.startsWith("/rp")) return "RP";
    if (pathname.startsWith("/edi")) return "EDI";
    if (pathname.startsWith("/so")) return "SO";
    if (pathname.startsWith("/sa")) return "SA";
    return null;
  }, []);

  useEffect(() => {
    setLoadingModule(null);
    const currentModule = detectCurrentModule();
    setActiveModule(currentModule);
  }, [detectCurrentModule]);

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
        return <FaShip size={20} />;
      case "CA":
        return <BiSolidCategory size={20} />;
      case "OM":
        return <FaChartLine size={20} />;
      case "MC":
        return <FaTools size={20} />;
      case "YARD":
        return <GiFactory size={20} />;
      case "CD":
        return <FaExchangeAlt size={20} />;
      case "BERTH":
        return <FaAnchor size={20} />;
      case "HIS":
        return <FaScroll size={20} />;
      case "RP":
        return <FaChartLine size={20} />;
      case "EDI":
        return <FaSatelliteDish size={20} />;
      case "SO":
        return <FaClipboard size={20} />;
      case "SA":
        return <MdManageAccounts size={20} />;
      default:
        return "";
    }
  };

  return (
    <div className="category">
      <Row gutter={20}>
        {listModule?.map((module: Module, index: number) => (
          <Col
            key={index}
            span={12}
            onClick={() => handleClick(module?.moduleCode)}
          >
            <div
              className={`category__name ${
                activeModule === module?.moduleCode
                  ? "category__name--active"
                  : ""
              }`}
            >
              {loadingModule === module?.moduleCode ? (
                <div
                  className=""
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    height: "100%",
                    color: "#128dba",
                  }}
                >
                  <Spin size="large" />
                </div>
              ) : (
                <>
                  <div>{icon(module?.moduleCode)}</div>
                  <div>{module?.moduleName}</div>
                </>
              )}
            </div>
          </Col>
        ))}
      </Row>
    </div>
  );
};

export default ChooseCategory;
