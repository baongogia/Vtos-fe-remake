/* eslint-disable @typescript-eslint/no-explicit-any */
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
  FaProjectDiagram,
  FaTruck,
} from "react-icons/fa";
import { GiFactory } from "react-icons/gi";
import "./index.scss";
import { useCallback, useEffect, useState, useMemo } from "react";
import { useDispatch, useSelector } from "react-redux";
import { selectAuthLogin } from "@/lib/store/slices/loginSlice";
import { clearShipData } from "@/lib/store/slices/shipDataSlice";
import { clearErrors } from "@/lib/store/slices/validationErrorsSlice";
import { IoDocumentText } from "react-icons/io5";
import { FaGears } from "react-icons/fa6";

interface Module {
  moduleCode: string;
  moduleName: string;
  parent?: string;
  sort?: number;
}

interface ModuleGroup {
  title: string;
  modules: Module[];
}

interface ChooseCategoryProps {
  openCategory?: boolean;
}

const deleteCookie = (cookieName: string) => {
  document.cookie = `${cookieName}=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;`;
};

// Component cho thanh divider
const ModuleDivider = ({ title }: { title: string }) => (
  <div className="module-divider">
    <div className="module-divider__line"></div>
    <div className="module-divider__title">{title}</div>
    <div className="module-divider__line"></div>
  </div>
);

const ChooseCategory: React.FC<ChooseCategoryProps> = () => {
  const [loadingModule, setLoadingModule] = useState<string | null>(null);
  const [activeModule, setActiveModule] = useState<string | null>(null);
  const [animatedItems, setAnimatedItems] = useState<Set<number>>(new Set());
  const dispatch = useDispatch();
  const { listModule } = useSelector(selectAuthLogin) as {
    listModule: Module[];
  };

  const modulesToDisplay = useMemo(() => {
    if (!listModule || listModule.length === 0) return [];
    // Thêm các module AI - Automation vào listModule để hiển thị
    const aiModules: Module[] = [
      {
        moduleCode: "SMART_GATE",
        moduleName: "Smart-Gate",
        parent: "AI - AUTOMATION",
        sort: 1,
      },
      {
        moduleCode: "SMART_BERTH",
        moduleName: "Smart-Berth",
        parent: "AI - AUTOMATION",
        sort: 2,
      },
      {
        moduleCode: "YARD_CONTROLLER",
        moduleName: "Yard Controller",
        parent: "AI - AUTOMATION",
        sort: 3,
      },
    ];
    if (
      listModule &&
      !listModule.some((m) => m.parent === "AI - AUTOMATION")
    ) {
      return [...listModule, ...aiModules];
    }
    return listModule || [];
  }, [listModule]);

  // Nhóm các module theo dữ liệu trả về (field parent) và sắp xếp theo sort
  const groupedModules = useMemo(() => {
    if (!modulesToDisplay || modulesToDisplay.length === 0) return [];
    const map = new Map<string, Module[]>();
    modulesToDisplay.forEach((module) => {
      const title = module.parent || "";
      if (!map.has(title)) map.set(title, []);
      map.get(title)!.push(module);
    });
    const groups: ModuleGroup[] = Array.from(map.entries()).map(
      ([title, modules]) => ({
        title,
        modules,
      })
    );

    const priorityOrder = new Map<string, number>([
      ["Planning", 0],
      ["Operation", 1],
      ["Management", 2],
      ["AI - AUTOMATION", 3],
    ]);

    return groups.sort(
      (a, b) =>
        (priorityOrder.get(a.title) ?? 999) -
        (priorityOrder.get(b.title) ?? 999)
    );
  }, [modulesToDisplay]);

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
    if (pathname.startsWith("/smart-gate")) return "SMART_GATE";
    if (pathname.startsWith("/smart-berth")) return "SMART_BERTH";
    if (pathname.startsWith("/yard-controller")) return "YARD_CONTROLLER";
    return null;
  }, []);

  useEffect(() => {
    setLoadingModule(null);
    const currentModule = detectCurrentModule();
    setActiveModule(currentModule);

    // Trigger animations with staggered timing for smoother performance
    if (modulesToDisplay && modulesToDisplay.length > 0) {
      setAnimatedItems(new Set());

      // Giữ nguyên delay animation
      const timer = setTimeout(() => {
        const allIndexes = modulesToDisplay.map((_, index) => index);
        setAnimatedItems(new Set(allIndexes));
      }, 100);

      return () => clearTimeout(timer);
    }
  }, [detectCurrentModule, modulesToDisplay]);

  const getAnimationClass = useCallback(
    (index: number) => {
      if (!animatedItems.has(index)) return "";
      return `slide-from-bottom slide-delay-${Math.min(index, 7)}`;
    },
    [animatedItems]
  );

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
      case "SMART_GATE":
        navigate("/smart-gate");
        break;
      case "SMART_BERTH":
        navigate("/smart-berth");
        break;
      case "YARD_CONTROLLER":
        navigate("/yard-controller");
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
        return <FaShip size={32} />;
      case "CA":
        return <BiSolidCategory size={32} />;
      case "OM":
        return <FaProjectDiagram size={32} />;
      case "MC":
        return <FaTools size={32} />;
      case "YARD":
        return <GiFactory size={32} />;
      case "CD":
        return <FaExchangeAlt size={32} />;
      case "BERTH":
        return <FaAnchor size={32} />;
      case "HIS":
        return <FaScroll size={32} />;
      case "RP":
        return <FaChartLine size={32} />;
      case "EDI":
        return <FaSatelliteDish size={32} />;
      case "SO":
        return <FaClipboard size={32} />;
      case "SA":
        return <MdManageAccounts size={32} />;
      case "BILLING":
        return <IoDocumentText size={32} />;
      case "SMART_GATE":
        // <img src="/icons/smart-gate.svg" alt="Smart Gate" />
        return <FaTruck size={32} />;
      case "SMART_BERTH":
        // <img src="/icons/smart-berth.svg" alt="Smart Berth" />
        return <FaAnchor size={32} />;
      case "YARD_CONTROLLER":
        // <img src="/icons/yard-controller.svg" alt="Yard Controller" />
        return <FaGears size={32} />;
      default:
        return "";
    }
  };

  const getBackgroundIcon = (module: string) => {
    switch (module) {
      case "SHIP":
        return <FaShip size={28} />;
      case "CA":
        return <BiSolidCategory size={28} />;
      case "OM":
        return <FaProjectDiagram size={28} />;
      case "MC":
        return <FaTools size={28} />;
      case "YARD":
        return <GiFactory size={28} />;
      case "CD":
        return <FaExchangeAlt size={28} />;
      case "BERTH":
        return <FaAnchor size={28} />;
      case "HIS":
        return <FaScroll size={28} />;
      case "RP":
        return <FaChartLine size={28} />;
      case "EDI":
        return <FaSatelliteDish size={28} />;
      case "SO":
        return <FaClipboard size={28} />;
      case "SA":
        return <MdManageAccounts size={28} />;
      case "BILLING":
        return <IoDocumentText size={28} />;
      case "SMART_GATE":
        // <img src="/icons/smart-gate.svg" alt="Smart Gate" />
        return <FaTruck size={28} />;
      case "SMART_BERTH":
        // <img src="/icons/smart-berth.svg" alt="Smart Berth" />
        return <FaAnchor size={28} />;
      case "YARD_CONTROLLER":
        // <img src="/icons/yard-controller.svg" alt="Yard Controller" />
        return <FaGears size={28} />;
      default:
        return <BiSolidCategory size={28} />;
    }
  };

  const getColSpans = () => {
    // Layout dọc: mỗi module chiếm full width (24 columns)
    return {
      xs: 24,
      sm: 24,
      md: 24,
      lg: 24,
      xl: 24,
      xxl: 24,
    } as const;
  };

  const colSpans = getColSpans();

  return (
    <div className="category">
      <div className="category__module">
        <Row gutter={[20, 20]} style={{ width: "100%", margin: 0 }}>
          {/* Cột 1: Planning */}
          <Col
            xs={24}
            sm={24}
            md={24}
            lg={8}
            xl={8}
            className="category__column"
          >
            {groupedModules
              ?.filter((group) => group.title === "Planning")
              .map((group, groupIndex) => (
                <div key={groupIndex} className="module-group">
                  <ModuleDivider title={group.title} />
                  <Row justify={"start"} gutter={[12, 12]}>
                    {group.modules?.map((module: Module, index: number) => (
                      <Col
                        key={index}
                        {...colSpans}
                        onClick={() => handleClick(module?.moduleCode)}
                      >
                        <div
                          className={`category__name ${getAnimationClass(
                            index
                          )} ${
                            activeModule === module?.moduleCode
                              ? "category__name--active"
                              : ""
                          }`}
                        >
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
              ))}
          </Col>
          {/* Cột 2: Management */}
          <Col
            xs={24}
            sm={24}
            md={24}
            lg={8}
            xl={8}
            className="category__column"
          >
            {groupedModules
              ?.filter((group) => group.title === "Management")
              .map((group, groupIndex) => (
                <div key={groupIndex} className="module-group">
                  <ModuleDivider title={group.title} />
                  <Row justify={"start"} gutter={[12, 12]}>
                    {group.modules?.map((module: Module, index: number) => (
                      <Col
                        key={index}
                        {...colSpans}
                        onClick={() => handleClick(module?.moduleCode)}
                      >
                        <div
                          className={`category__name ${getAnimationClass(
                            index
                          )} ${
                            activeModule === module?.moduleCode
                              ? "category__name--active"
                              : ""
                          }`}
                        >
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
              ))}
          </Col>
          {/* Cột 3: Operation */}
          <Col
            xs={24}
            sm={24}
            md={24}
            lg={8}
            xl={8}
            className="category__column"
          >
            {groupedModules
              ?.filter((group) => group.title === "Operation")
              .map((group, groupIndex) => (
                <div key={groupIndex} className="module-group">
                  <ModuleDivider title={group.title} />
                  <Row justify={"start"} gutter={[12, 12]}>
                    {group.modules?.map((module: Module, index: number) => (
                      <Col
                        key={index}
                        {...colSpans}
                        onClick={() => handleClick(module?.moduleCode)}
                      >
                        <div
                          className={`category__name ${getAnimationClass(
                            index
                          )} ${
                            activeModule === module?.moduleCode
                              ? "category__name--active"
                              : ""
                          }`}
                        >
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
              ))}
          </Col>
        </Row>

        <Row gutter={[20, 20]} style={{ width: "100%", margin: 0 }}>
          {/* Cột 1: AI - Automation */}
          <Col
            xs={24}
            sm={24}
            md={24}
            lg={8}
            xl={8}
            className="category__column"
          >
            {groupedModules
              ?.filter((group) => group.title === "AI - Automation")
              .map((group, groupIndex) => (
                <div key={groupIndex} className="module-group">
                  <ModuleDivider title={group.title} />
                  <Row justify={"start"} gutter={[12, 12]}>
                    {group.modules?.map((module: Module, index: number) => (
                      <Col
                        key={index}
                        {...colSpans}
                        onClick={() => handleClick(module?.moduleCode)}
                      >
                        <div
                          className={`category__name ${getAnimationClass(
                            index
                          )} ${
                            activeModule === module?.moduleCode
                              ? "category__name--active"
                              : ""
                          }`}
                        >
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
              ))}
            </Col>
            </Row>
      </div>
    </div>
  );
};

export default ChooseCategory;
