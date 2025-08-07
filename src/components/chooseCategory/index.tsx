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
import { HiOutlineDocumentText } from "react-icons/hi2";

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
  const [animatedItems, setAnimatedItems] = useState<Set<number>>(new Set());
  const dispatch = useDispatch();
  const { listModule } = useSelector(selectAuthLogin);
  console.log("🚀 ~ ChooseCategory ~ listModule:", listModule);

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
    if (pathname.startsWith("/billing")) return "BILLING";
    return null;
  }, []);

  useEffect(() => {
    setLoadingModule(null);
    const currentModule = detectCurrentModule();
    setActiveModule(currentModule);

    // Trigger animations with staggered timing for smoother performance
    if (listModule && listModule.length > 0) {
      setAnimatedItems(new Set());

      // Use setTimeout with minimal delay to allow DOM to settle
      const timer = setTimeout(() => {
        const allIndexes = listModule.map((_, index) => index);
        setAnimatedItems(new Set(allIndexes));
      }, 100);

      return () => clearTimeout(timer);
    }
  }, [detectCurrentModule, listModule]);

  const getAnimationClass = (index: number) => {
    if (!animatedItems.has(index)) return "";
    return `slide-from-bottom slide-delay-${Math.min(index, 7)}`;
  };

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
      case "BILLING":
        navigate("/billing");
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
        return <FaShip size={48} />;
      case "CA":
        return <BiSolidCategory size={48} />;
      case "OM":
        return <FaChartLine size={48} />;
      case "MC":
        return <FaTools size={48} />;
      case "YARD":
        return <GiFactory size={48} />;
      case "CD":
        return <FaExchangeAlt size={48} />;
      case "BERTH":
        return <FaAnchor size={48} />;
      case "HIS":
        return <FaScroll size={48} />;
      case "RP":
        return <FaChartLine size={48} />;
      case "EDI":
        return <FaSatelliteDish size={48} />;
      case "SO":
        return <FaClipboard size={48} />;
      case "SA":
        return <MdManageAccounts size={48} />;
      case "BILLING":
        return <HiOutlineDocumentText size={48} />;
      default:
        return "";
    }
  };

  const getBackgroundIcon = (module: string) => {
    switch (module) {
      case "SHIP":
        return <FaShip size={40} />;
      case "CA":
        return <BiSolidCategory size={40} />;
      case "OM":
        return <FaChartLine size={40} />;
      case "MC":
        return <FaTools size={40} />;
      case "YARD":
        return <GiFactory size={40} />;
      case "CD":
        return <FaExchangeAlt size={40} />;
      case "BERTH":
        return <FaAnchor size={40} />;
      case "HIS":
        return <FaScroll size={40} />;
      case "RP":
        return <FaChartLine size={40} />;
      case "EDI":
        return <FaSatelliteDish size={40} />;
      case "SO":
        return <FaClipboard size={40} />;
      case "SA":
        return <MdManageAccounts size={40} />;
      case "BILLING":
        return <HiOutlineDocumentText size={40} />;
      default:
        return <BiSolidCategory size={40} />;
    }
  };

  return (
    <div className="category">
      <Row
        style={{
          gap: 0,
        }}
        gutter={[6, 6]}
      >
        {listModule?.map((module: Module, index: number) => (
          <Col
            key={index}
            xs={12}
            sm={8}
            md={8}
            lg={8}
            xl={6}
            xxl={6}
            onClick={() => handleClick(module?.moduleCode)}
          >
            <div
              className={`category__name ${getAnimationClass(index)} ${
                activeModule === module?.moduleCode
                  ? "category__name--active"
                  : ""
              }`}
            >
              {/* Quarter-circle in top-left corner with icon */}
              <div className="category__name-quarter-circle">
                <div className="category__name-icon">
                  {icon(module?.moduleCode)}
                </div>
              </div>

              <div className="category__name-bg-icon">
                {getBackgroundIcon(module?.moduleCode)}
              </div>

              {loadingModule === module?.moduleCode ? (
                <div className="category__name-loading">
                  <Spin size="large" />
                </div>
              ) : (
                <div className="category__name-content">
                  <div className="category__name-text">
                    {module?.moduleName}
                  </div>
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
