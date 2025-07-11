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
  const [animatedItems, setAnimatedItems] = useState<Set<number>>(new Set());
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

    // Trigger staggered animation for items
    if (listModule && listModule.length > 0) {
      setAnimatedItems(new Set());
      listModule.forEach((_, index) => {
        setTimeout(() => {
          setAnimatedItems((prev) => new Set(Array.from(prev).concat(index)));
        }, index * 80); // Faster stagger - 80ms instead of 150ms
      });
    }
  }, [detectCurrentModule, listModule]);

  const getAnimationClass = (index: number) => {
    if (!animatedItems.has(index)) return "";

    const animations = [
      "slide-from-left",
      "slide-from-right",
      "slide-from-top",
      "slide-from-bottom",
    ];
    return animations[index % animations.length];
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
      default:
        console.log("No matching module");
        setLoadingModule(null);
        return;
    }
  };

  const icon = (module: string) => {
    switch (module) {
      case "SHIP":
        return <FaShip size={24} />;
      case "CA":
        return <BiSolidCategory size={24} />;
      case "OM":
        return <FaChartLine size={24} />;
      case "MC":
        return <FaTools size={24} />;
      case "YARD":
        return <GiFactory size={24} />;
      case "CD":
        return <FaExchangeAlt size={24} />;
      case "BERTH":
        return <FaAnchor size={24} />;
      case "HIS":
        return <FaScroll size={24} />;
      case "RP":
        return <FaChartLine size={24} />;
      case "EDI":
        return <FaSatelliteDish size={24} />;
      case "SO":
        return <FaClipboard size={24} />;
      case "SA":
        return <MdManageAccounts size={24} />;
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
      default:
        return <BiSolidCategory size={40} />;
    }
  };

  return (
    <div className="category">
      <Row gutter={[12, 8]} style={{ height: "100%" }}>
        {listModule?.map((module: Module, index: number) => (
          <Col
            key={index}
            xs={24}
            sm={12}
            md={12}
            lg={8}
            xl={6}
            xxl={6}
            onClick={() => handleClick(module?.moduleCode)}
          >
            <div
              className={`category__name ${
                activeModule === module?.moduleCode
                  ? "category__name--active"
                  : ""
              } ${getAnimationClass(index)}`}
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
