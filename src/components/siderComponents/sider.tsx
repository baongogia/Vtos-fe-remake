/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useState, useEffect, useRef, useLayoutEffect } from "react";
import "./index.scss";
import SectionComponent from "./SectionComponent";
import { selectPermissions } from "@/lib/store/slices/permissions";
import { useSelector } from "react-redux";
import { createCategoriesData } from "@/utils/client/createCategoriesData";
// Interface
interface ModuleData {
  title: string;
  icon: JSX.Element;
  link: string | null;
}
interface CategoryData {
  icon: JSX.Element;
  title: string;
  link: string;
}
interface GroupMapping {
  [key: string]: {
    title: string;
    icon: JSX.Element;
    order: number;
  };
}
interface MenuMapping {
  [key: string]: {
    icon: JSX.Element;
    title: string;
    group?: string;
    link?: string;
  };
}
interface SiderComponents2Props {
  setOpenMenu: React.Dispatch<React.SetStateAction<boolean>>;
  phanhe: string;
  groupMapping: GroupMapping;
  menuMapping: MenuMapping;
}

const SiderComponents2: React.FC<SiderComponents2Props> = ({
  setOpenMenu,
  phanhe,
  menuMapping,
  groupMapping,
}) => {
  const selectSider = useSelector(selectPermissions);
  const { permissions } = selectSider;
  const { categoriesData, moduleData } = createCategoriesData(
    permissions,
    groupMapping,
    menuMapping,
    phanhe
  ) as {
    categoriesData: { [key: string]: CategoryData[] };
    moduleData: { [key: string]: ModuleData };
  };

  // console.log({ categoriesData });
  // console.log({ moduleData });

  // Default state
  const [activeGroup, setActiveGroup] = useState<string>(() => {
    const storedActiveGroup = localStorage.getItem("activeGroup");
    const defaultGroupKey = Object.keys(groupMapping)[0] || "";
    const defaultGroupTitle = groupMapping[defaultGroupKey]?.title || "";

    if (
      storedActiveGroup &&
      Object.values(groupMapping).some(
        (group) => group.title === storedActiveGroup
      )
    ) {
      return storedActiveGroup;
    }
    return defaultGroupTitle;
  });

  const getDefaultCategoryKey = () => {
    const sortedGroups = Object.keys(groupMapping).sort(
      (a, b) => groupMapping[a].order - groupMapping[b].order
    );
    const firstGroupKey = sortedGroups[0];

    return firstGroupKey && categoriesData[firstGroupKey]
      ? firstGroupKey
      : Object.keys(categoriesData)[0] || "";
  };

  const [hoveredItem, setHoveredItem] = useState<string | null>(() => {
    const storedHoveredItem = localStorage.getItem("hoveredItem");
    let defaultHoveredKey: string = "";
    if (phanhe === "rp") {
      defaultHoveredKey = "Bãi";
    } else if (phanhe === "cd") {
      defaultHoveredKey = "Thay đổi";
    } else if (phanhe === "edi") {
      defaultHoveredKey = "Hệ thống";
    } else if (phanhe === "om") {
      defaultHoveredKey = "Hàng nhập";
    } else if (phanhe === "ship") {
      defaultHoveredKey = "Hệ thống";
    } else if (phanhe === "yard") {
      defaultHoveredKey = "Định nghĩa";
    } else if (phanhe === "sa") {
      defaultHoveredKey = "Quản trị hệ thống";
    } else if (phanhe === "berth") {
      defaultHoveredKey = "Định nghĩa";
    } else {
      defaultHoveredKey = getDefaultCategoryKey();
    }

    // Chỉ dùng giá trị từ localStorage nếu nó hợp lệ
    if (storedHoveredItem && categoriesData.hasOwnProperty(storedHoveredItem)) {
      return storedHoveredItem;
    }
    return defaultHoveredKey;
  });

  // console.log({ activeGroup, hoveredItem });
  // console.log({ categoriesData });
  // console.log(Object.keys(categoriesData)[0]);

  useEffect(() => {
    const activeGroupKey = Object.keys(groupMapping).find(
      (key) => groupMapping[key].title === activeGroup
    );

    if (
      activeGroupKey &&
      categoriesData[activeGroupKey] &&
      hoveredItem !== activeGroupKey
    ) {
      // console.log("Syncing hoveredItem with activeGroup:", activeGroupKey);
      setHoveredItem(activeGroupKey); // Đồng bộ hoveredItem với activeGroup
    }
  }, [activeGroup, groupMapping, categoriesData, hoveredItem]);

  useEffect(() => {
    const defaultGroupKey =
      groupMapping[Object.keys(groupMapping)[0]]?.title || "";
    const isValidActiveGroup = Object.values(groupMapping).some(
      (group) => group.title === activeGroup
    );
    if (!isValidActiveGroup) {
      // console.log("Resetting activeGroup to default:", defaultGroupKey);
      setActiveGroup(defaultGroupKey);
    }
  }, [groupMapping, activeGroup]); // Chỉ chạy khi groupMapping thay đổi

  useEffect(() => {
    const storedActiveGroup = localStorage.getItem("activeGroup");
    if (activeGroup && storedActiveGroup !== activeGroup) {
      localStorage.setItem("activeGroup", activeGroup);
    }
  }, [activeGroup]);

  useEffect(() => {
    const storedHoveredItem = localStorage.getItem("hoveredItem");
    if (hoveredItem && storedHoveredItem !== hoveredItem) {
      localStorage.setItem("hoveredItem", hoveredItem);
    }
  }, [hoveredItem]);

  const tabsRef = useRef<HTMLDivElement | null>(null);
  const selectorRef = useRef<HTMLDivElement | null>(null);
  useEffect(() => {
    const updateActiveState = () => {
      const path = window.location.pathname;
      const activeItemKey = Object.keys(menuMapping).find(
        (key) => menuMapping[key].link === path
      );

      if (activeItemKey) {
        const group = menuMapping[activeItemKey].group;
        if (group) {
          setActiveGroup(group);
        }
      }
    };
    updateActiveState();
    window.addEventListener("popstate", updateActiveState);
    return () => {
      window.removeEventListener("popstate", updateActiveState);
    };
  }, [menuMapping]);

  // Animation

  const canvasRefs = useRef<Array<HTMLCanvasElement | null>>([]);

  const debounce = (
    func: (...args: any[]) => void,
    wait: number
  ): ((...args: any[]) => void) => {
    let timeout: NodeJS.Timeout;
    return (...args: any[]) => {
      clearTimeout(timeout);
      timeout = setTimeout(() => func(...args), wait);
    };
  };

  // Effect để xử lý canvas animation
  useLayoutEffect(() => {
    canvasRefs.current.forEach((canvas) => {
      if (!canvas) return;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      let width = canvas.offsetWidth;
      let height = canvas.offsetHeight;
      const particles = 60;
      const minRadius = 2;
      const maxRadius = 5;
      const x = width / particles;

      const Bubbles = Array.from({ length: particles }, (_, i) => ({
        x: i * x,
        y: height * Math.random(),
        r: minRadius + Math.random() * (maxRadius - minRadius),
        speed: 10 * Math.random(),
        alpha: 0.5,
      }));

      let animationFrameId: number; // Lưu trữ ID của requestAnimationFrame

      const drawBubbles = () => {
        canvas.width = width;
        canvas.height = height;

        Bubbles.forEach((b) => {
          ctx.beginPath();
          ctx.arc(b.x, b.y, b.r, 0, 2 * Math.PI);

          b.alpha = 0.5 * (b.y / height);

          if (b.speed > 1) {
            b.speed = Math.random() * 1.5;
          }

          ctx.strokeStyle = "rgba(255, 255, 255, 0.5)";
          ctx.stroke();
          ctx.fillStyle = `hsla(203, 75%, 69%, ${b.alpha})`;
          ctx.fill();

          b.y -= b.speed;

          if (b.y < 0) {
            b.y = height;
            b.speed = Math.random() * 5;
          }
        });

        animationFrameId = requestAnimationFrame(drawBubbles);
      };

      const draw = () => {
        drawBubbles();
      };

      const resizeCanvas = debounce(() => {
        width = canvas.offsetWidth;
        height = canvas.offsetHeight;
        draw();
      }, 200);

      // Khởi chạy animation
      draw();
      window.addEventListener("resize", resizeCanvas);

      return () => {
        window.removeEventListener("resize", resizeCanvas);
        cancelAnimationFrame(animationFrameId); // Hủy animation khi component bị unmount hoặc re-render
      };
    });
  }, []);

  // Effect để xử lý selector
  const [forceUpdate, setForceUpdate] = useState(0);

  // Theo dõi thay đổi kích thước cửa sổ để cập nhật
  useLayoutEffect(() => {
    const handleResize = () => setForceUpdate((prev) => prev + 1);
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  useLayoutEffect(() => {
    const updateSelector = () => {
      requestAnimationFrame(() => {
        if (!tabsRef.current || !selectorRef.current) return;

        const activeTab = tabsRef.current.querySelector(".active");
        if (activeTab) {
          selectorRef.current.style.width = `${
            (activeTab as HTMLElement).offsetWidth
          }px`;
          selectorRef.current.style.transform = `translateX(${
            (activeTab as HTMLElement).offsetLeft
          }px)`;
        }
      });
    };

    updateSelector(); // Cập nhật ngay khi component mount

    // Dùng ResizeObserver để theo dõi thay đổi kích thước
    const resizeObserver = new ResizeObserver(updateSelector);
    if (tabsRef.current) {
      resizeObserver.observe(tabsRef.current);
    }

    // Theo dõi thay đổi trên từng tab con
    tabsRef.current?.querySelectorAll("a").forEach((tab) => {
      resizeObserver.observe(tab);
    });

    return () => resizeObserver.disconnect();
  }, [activeGroup, forceUpdate]);

  // Default select
  const defaultSelectedMenuItem = Object.keys(groupMapping).find(
    (key) => groupMapping[key].order === 0
  );

  // Lấy title từ groupMapping nếu tìm thấy
  const defaultTitle = defaultSelectedMenuItem
    ? groupMapping[defaultSelectedMenuItem].title
    : "";
  // Sử dụng giá trị từ localStorage hoặc defaultTitle
  const storedSelectedMenuItem = localStorage.getItem("selectedMenuItem");
  const [selectedMenuItem, setSelectedMenuItem] = useState<string>(
    storedSelectedMenuItem || defaultTitle
  );
  // Handle
  useEffect(() => {
    localStorage.setItem("hoveredItem", hoveredItem || "");
  }, [hoveredItem]);

  useEffect(() => {
    localStorage.setItem("selectedMenuItem", selectedMenuItem);

    // Function to remove circular references
    function removeCircularReferences() {
      const seen = new WeakSet(); // Track seen objects to avoid circular references
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      return function (key: string, value: any) {
        // Check if the value is an object
        if (typeof value === "object" && value !== null) {
          if (seen.has(value)) {
            return; // Skip objects already seen to prevent circular references
          }
          seen.add(value);
        }
        // Filter out any specific non-serializable properties like _context or Provider
        if (key === "_context" || key === "Provider") {
          return undefined;
        }
        return value;
      };
    }

    try {
      // Use the removeCircularReferences function to handle circular structures
      const dataToStore = JSON.stringify(
        categoriesData,
        removeCircularReferences()
      );
      localStorage.setItem("categoriesData", dataToStore);
      const storageEvent = new Event("localStorageUpdate");
      window.dispatchEvent(storageEvent);
    } catch (error) {
      console.error("Error saving categoriesData to localStorage:", error);
    }
  }, [selectedMenuItem, categoriesData]);

  const handleMouseEnter = (key: string) => {
    setHoveredItem(key);
  };

  const handleTabClick = (groupKey: string) => {
    setActiveGroup(groupKey);
  };

  useEffect(() => {
    localStorage.setItem("activeGroup", activeGroup);
  }, [activeGroup]);

  const handleCategoryClick = (category: CategoryData) => {
    setSelectedMenuItem(category.title);
  };

  const getDefaultCategory = () => {
    const firstKey = Object.keys(categoriesData)[0];
    return categoriesData[firstKey] || [];
  };

  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        position: "relative",
        transform: "translateY(-5%)",
        zIndex: 10,
      }}
    >
      <div className="container">
        <div className="content">
          {/* Group */}
          <div className="wrapper">
            <nav className="tabs" ref={tabsRef}>
              <div
                style={{ transitionDuration: "300ms" }}
                className="selector"
                ref={selectorRef}
              ></div>
              {Object.keys(moduleData).map((groupKey, index) => (
                <>
                  <a
                    key={groupKey}
                    href={
                      categoriesData[groupKey]?.[0]?.link ||
                      moduleData[groupKey]?.link ||
                      "/default"
                    }
                    style={{ position: "relative" }}
                    className={activeGroup === groupKey ? "active" : ""}
                    onClick={(e) => {
                      if (
                        (phanhe !== "sa" && phanhe !== "ship") ||
                        (groupKey !== "Thiết Lập Quy Luật" &&
                          groupKey !== "Thông Tin Tàu")
                      ) {
                        e.preventDefault();
                        setSelectedMenuItem("");
                      } else {
                        setOpenMenu(false);
                      }
                      handleTabClick(groupKey);
                      handleMouseEnter(groupKey);
                    }}
                  >
                    <div className="tabs-icon">{moduleData[groupKey].icon}</div>
                    <span
                      className="tabs-title"
                      style={{ fontSize: 18, letterSpacing: 2 }}
                    >
                      {moduleData[groupKey].title}
                    </span>
                    <canvas
                      style={{
                        position: "absolute",
                        bottom: 0,
                        width: "100%",
                        zIndex: 10,
                        left: 0,
                      }}
                      className="tabs-bubbles"
                      ref={(el) => {
                        canvasRefs.current[index] = el;
                      }}
                      id="bubbles"
                    ></canvas>
                  </a>
                </>
              ))}
            </nav>
          </div>
          {/* Items */}
          <div
            style={{ width: "100%", marginTop: 25 }}
            className="text-content"
          >
            {hoveredItem &&
            categoriesData[hoveredItem] &&
            categoriesData[hoveredItem].length > 0 ? (
              <SectionComponent
                openMenu={() => setOpenMenu(false)}
                categories={categoriesData[hoveredItem]}
                selectedMenuItem={hoveredItem}
                onCategoryClick={handleCategoryClick}
                titleIcon={moduleData[hoveredItem]?.icon}
                titleText={moduleData[hoveredItem]?.title}
                active={
                  window.location.pathname === moduleData[hoveredItem]?.link
                }
              />
            ) : (
              <SectionComponent
                openMenu={() => setOpenMenu(false)}
                categories={getDefaultCategory()}
                selectedMenuItem={Object.keys(categoriesData)[0]}
                onCategoryClick={handleCategoryClick}
                titleIcon={moduleData[Object.keys(categoriesData)[0]]?.icon}
                titleText={moduleData[Object.keys(categoriesData)[0]]?.title}
                active={
                  window.location.pathname ===
                  moduleData[Object.keys(categoriesData)[0]]?.link
                }
              />
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default SiderComponents2;
