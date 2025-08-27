/* eslint-disable @typescript-eslint/no-explicit-any */
import { Col, Row, Spin, Button } from "antd";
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
  FaSignOutAlt,
} from "react-icons/fa";
import { GiFactory } from "react-icons/gi";
import "./index.scss";
import { useCallback, useEffect, useState, useMemo, useRef } from "react";
import { clearAuthData, selectAuthLogin } from "@/lib/store/slices/loginSlice";
import { useDispatch, useSelector } from "react-redux";
import { clearShipData } from "@/lib/store/slices/shipDataSlice";
import { clearErrors } from "@/lib/store/slices/validationErrorsSlice";
import { showError } from "@/hooks/useNotification";
import { logout } from "@/services/sa/api";
import { IoDocumentText } from "react-icons/io5";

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

const ChooseCategory = () => {
  const [loadingModule, setLoadingModule] = useState<string | null>(null);
  const [activeModule, setActiveModule] = useState<string | null>(null);
  const [animatedItems, setAnimatedItems] = useState<Set<number>>(new Set());
  const scalerRef = useRef<HTMLDivElement | null>(null);
  const contentRef = useRef<HTMLDivElement | null>(null);
  const dispatch = useDispatch();
  const { listModule } = useSelector(selectAuthLogin) as {
    listModule: Module[];
  };

  const modulesToDisplay = useMemo(() => {
    if (!listModule || listModule.length === 0) return [];
    return listModule;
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
        modules: [...modules].sort((a, b) => (a.sort ?? 0) - (b.sort ?? 0)),
      })
    );

    const priorityOrder = new Map<string, number>([
      ["Planning", 0],
      ["Operation", 1],
      ["Management", 2],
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
        return <IoDocumentText size={48} />;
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
        return <IoDocumentText size={40} />;
      default:
        return <BiSolidCategory size={40} />;
    }
  };

  const getColSpans = (count?: number) => {
    if (!count || count >= 4) {
      return {
        xs: 6,
        sm: 6,
        md: 6,
        lg: 6,
        xl: 6,
        xxl: 6,
      } as const;
    }
    if (count === 1) {
      return {
        xs: 24,
        sm: 24,
        md: 24,
        lg: 24,
        xl: 24,
        xxl: 24,
      } as const;
    }
    if (count === 2) {
      return {
        xs: 24,
        sm: 12,
        md: 12,
        lg: 12,
        xl: 12,
        xxl: 12,
      } as const;
    }
    return {
      xs: 24,
      sm: 12,
      md: 8,
      lg: 8,
      xl: 8,
      xxl: 8,
    } as const;
  };

  const colSpans = getColSpans(modulesToDisplay?.length);

  // Hàm xử lý đăng xuất
  const select = useSelector(selectAuthLogin);
  const handleLogOut = async () => {
    try {
      await logout(select.accessToken, select.refreshToken);
      dispatch(clearAuthData());
      dispatch(clearShipData());
      localStorage.removeItem("activeGroup");
      localStorage.removeItem("hoveredItem");
      // Xóa cookies
      document.cookie = "token=; Max-Age=0; path=/;";
      document.cookie = "refreshToken=; Max-Age=0; path=/;";
      window.location.href = "/";
    } catch (error: any) {
      showError(error.response?.data?.message);
    }
  };

  // Auto-scale content to fit within viewport without overflow
  useEffect(() => {
    const updateScale = () => {
      if (!scalerRef.current || !contentRef.current) return;
      // Temporarily reset scale to 1 to measure natural size
      scalerRef.current.style.transform = "scale(1)";
      const viewportWidth = window.innerWidth;
      const viewportHeight = window.innerHeight;
      const rect = contentRef.current.getBoundingClientRect();
      const width = rect.width || 1;
      const height = rect.height || 1;
      const padding = 16; // small safety padding
      const scaleX = (viewportWidth - padding) / width;
      const scaleY = (viewportHeight - padding) / height;
      const nextScale = Math.min(1, scaleX, scaleY);
      scalerRef.current.style.transform = `scale(${nextScale})`;
    };

    updateScale();
    const ro = new ResizeObserver(() => updateScale());
    if (contentRef.current) ro.observe(contentRef.current);
    window.addEventListener("resize", updateScale);
    window.addEventListener("orientationchange", updateScale);
    return () => {
      window.removeEventListener("resize", updateScale);
      window.removeEventListener("orientationchange", updateScale);
      ro.disconnect();
    };
  }, [modulesToDisplay.length]);

  return (
    <div className="category">
      {/* Nút đăng xuất */}
      <div className="logout-button-container">
        <Button
          type="text"
          icon={<FaSignOutAlt />}
          onClick={handleLogOut}
          className="logout-button"
          title="Đăng xuất"
        >
          Đăng xuất
        </Button>
      </div>

      <div
        ref={scalerRef}
        className="category__scaler"
        style={{ transformOrigin: "top center" }}
      >
        <div ref={contentRef}>
          {groupedModules?.map((group, groupIndex) => (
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
          ))}
        </div>
      </div>
    </div>
  );
};

export default ChooseCategory;
