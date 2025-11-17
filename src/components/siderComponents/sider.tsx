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

  const [activeGroup, setActiveGroup] = useState<string>(() => {
    const storedActiveGroup = localStorage.getItem("activeGroup");
    const defaultGroupKey = Object.keys(groupMapping)[0] || "";

    if (
      storedActiveGroup &&
      Object.keys(groupMapping).includes(storedActiveGroup)
    ) {
      return storedActiveGroup;
    }

    // Nếu storedActiveGroup là title, tìm key tương ứng
    if (storedActiveGroup) {
      const keyByTitle = Object.keys(groupMapping).find(
        (key) => groupMapping[key].title === storedActiveGroup
      );
      if (keyByTitle) {
        return keyByTitle;
      }
    }

    return defaultGroupKey;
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
    } else if (phanhe === "sg") {
      defaultHoveredKey = "Giám sát cổng thông tin";
    } else if (phanhe === "sb") {
      defaultHoveredKey = "Smart Berth";
    } else if (phanhe === "yc") {
      defaultHoveredKey = "Yard Controller";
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

  // Thêm effect để đảm bảo activeGroup và hoveredItem được set đúng khi dữ liệu sẵn sàng
  useEffect(() => {
    if (Object.keys(categoriesData).length > 0) {
      // Đảm bảo activeGroup tồn tại trong categoriesData
      if (
        !categoriesData[activeGroup] ||
        categoriesData[activeGroup].length === 0
      ) {
        const firstAvailableGroup = Object.keys(categoriesData)[0];
        if (firstAvailableGroup) {
          setActiveGroup(firstAvailableGroup);
        }
      }

      // Đảm bảo hoveredItem tồn tại trong categoriesData
      if (
        !hoveredItem ||
        !categoriesData[hoveredItem] ||
        categoriesData[hoveredItem].length === 0
      ) {
        const firstAvailableGroup = Object.keys(categoriesData)[0];
        if (firstAvailableGroup) {
          setHoveredItem(firstAvailableGroup);
        }
      }
    }
  }, [categoriesData, activeGroup, hoveredItem]);

  useEffect(() => {
    if (
      activeGroup &&
      categoriesData[activeGroup] &&
      hoveredItem !== activeGroup
    ) {
      setHoveredItem(activeGroup);
    }
  }, [activeGroup, categoriesData, hoveredItem]);

  useEffect(() => {
    localStorage.setItem("activeGroup", activeGroup);
  }, [activeGroup]);

  useEffect(() => {
    localStorage.setItem("hoveredItem", hoveredItem || "");
  }, [hoveredItem]);

  const tabsRef = useRef<HTMLDivElement | null>(null);
  const selectorRef = useRef<HTMLDivElement | null>(null);

  // Thêm effect để cập nhật active state dựa trên URL hiện tại
  useEffect(() => {
    const updateActiveState = () => {
      const path = window.location.pathname;
      const activeItemKey = Object.keys(menuMapping).find(
        (key) => menuMapping[key].link === path
      );

      if (activeItemKey) {
        const group = menuMapping[activeItemKey].group;
        if (group && categoriesData[group]) {
          setActiveGroup(group);
          setHoveredItem(group);
        }
      }
    };

    // Delay một chút để đảm bảo dữ liệu đã sẵn sàng
    const timer = setTimeout(updateActiveState, 100);

    window.addEventListener("popstate", updateActiveState);
    return () => {
      clearTimeout(timer);
      window.removeEventListener("popstate", updateActiveState);
    };
  }, [menuMapping, categoriesData]);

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
      const particles = 25;
      const minRadius = 2.5;
      const maxRadius = 4.5;

      // Tạo bubbles với tham số cố định, không phụ thuộc vào kích thước
      const Bubbles = Array.from({ length: particles }, (_, i) => ({
        x: (i / particles) * 100, // Vị trí theo phần trăm (0-100)
        y: Math.random() * 100, // Vị trí theo phần trăm (0-100)
        r: minRadius + Math.random() * (maxRadius - minRadius), // Kích thước cố định
        speed: 0.1 + Math.random() * 0.3, // Tốc độ chậm hơn (0.1-0.4)
        alpha: 0.3 + Math.random() * 0.4, // Alpha cố định (0.3-0.7)
      }));

      let animationFrameId: number;
      let isAnimating = true;

      const drawBubbles = () => {
        if (!isAnimating) return;

        // Cập nhật kích thước canvas nếu cần
        const currentWidth = canvas.offsetWidth;
        const currentHeight = canvas.offsetHeight;

        if (canvas.width !== currentWidth || canvas.height !== currentHeight) {
          canvas.width = currentWidth;
          canvas.height = currentHeight;
          width = currentWidth;
          height = currentHeight;
        }

        ctx.clearRect(0, 0, width, height);

        Bubbles.forEach((b) => {
          // Chuyển đổi vị trí phần trăm thành pixel thực tế
          const realX = (b.x / 100) * width;
          const realY = (b.y / 100) * height;

          ctx.beginPath();
          ctx.arc(realX, realY, b.r, 0, 2 * Math.PI);

          // Alpha gradient được cải thiện để bong bóng rõ nét hơn
          const alphaFactor = Math.max(0.4, (100 - b.y) / 100); // Tối thiểu 0.4
          const finalAlpha = Math.min(0.9, b.alpha * alphaFactor * 1.2); // Tăng độ rõ

          ctx.fillStyle = `rgba(255, 255, 255, ${finalAlpha * 0.15})`;
          ctx.fill();

          // Vẽ border với hiệu ứng glow nhẹ
          ctx.strokeStyle = `rgba(255, 255, 255, ${finalAlpha})`;
          ctx.lineWidth = 0.8;
          ctx.stroke();

          // Thêm inner glow nhẹ để bong bóng đẹp hơn
          if (finalAlpha > 0.3) {
            ctx.beginPath();
            ctx.arc(realX, realY, b.r - 0.5, 0, 2 * Math.PI);
            ctx.strokeStyle = `rgba(255, 255, 255, ${finalAlpha * 0.3})`;
            ctx.lineWidth = 0.3;
            ctx.stroke();
          }

          // Di chuyển bubble theo phần trăm (không phụ thuộc vào kích thước canvas)
          b.y -= b.speed;

          // Reset bubble khi ra khỏi màn hình
          if (b.y < -5) {
            b.y = 105; // Reset về dưới màn hình (105%)
            // Giữ nguyên tốc độ và vị trí x ban đầu
          }
        });

        animationFrameId = requestAnimationFrame(drawBubbles);
      };

      const resizeCanvas = debounce(() => {
        // Chỉ cập nhật kích thước canvas, không thay đổi gì khác
        width = canvas.offsetWidth;
        height = canvas.offsetHeight;
        // Không reset bubbles, không thay đổi tốc độ hay vị trí
      }, 100);

      // Khởi chạy animation
      drawBubbles();
      window.addEventListener("resize", resizeCanvas);

      return () => {
        isAnimating = false;
        window.removeEventListener("resize", resizeCanvas);
        if (animationFrameId) {
          cancelAnimationFrame(animationFrameId);
        }
      };
    });
  }, [activeGroup]); // Thêm activeGroup vào dependency để animation khởi động lại khi tab thay đổi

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
      // Delay để đảm bảo DOM đã render hoàn toàn
      setTimeout(() => {
        requestAnimationFrame(() => {
          if (!tabsRef.current || !selectorRef.current) return;

          const activeTab = tabsRef.current.querySelector(".active");
          if (activeTab) {
            const selector = selectorRef.current;
            const currentLeft = parseInt(
              selector.style.transform.replace(/[^\d-]/g, "") || "0"
            );
            const targetLeft = (activeTab as HTMLElement).offsetLeft;
            const targetWidth = (activeTab as HTMLElement).offsetWidth;

            // Thêm class transitioning để trigger animation
            selector.classList.add("transitioning");

            // Set CSS custom properties cho smooth animation
            selector.style.setProperty("--start-x", `${currentLeft}px`);
            selector.style.setProperty("--end-x", `${targetLeft}px`);

            // Apply transform và width với smooth transition
            selector.style.width = `${targetWidth}px`;
            selector.style.transform = `translateX(${targetLeft}px)`;

            // Remove transitioning class sau khi animation hoàn thành
            setTimeout(() => {
              selector.classList.remove("transitioning");
            }, 800);
          }
        });
      }, 50); // Delay 50ms để đảm bảo DOM đã sẵn sàng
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
  }, [activeGroup, forceUpdate, categoriesData]); // Thêm categoriesData vào dependencies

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

  // Thêm effect để đảm bảo CSS được kích hoạt đúng cách khi component mount
  useEffect(() => {
    // Force re-render để đảm bảo CSS được apply
    const timer = setTimeout(() => {
      setForceUpdate((prev) => prev + 1);
    }, 100);

    // Thêm một timer nữa để đảm bảo mọi thứ đã sẵn sàng
    const timer2 = setTimeout(() => {
      setForceUpdate((prev) => prev + 1);
    }, 300);

    return () => {
      clearTimeout(timer);
      clearTimeout(timer2);
    };
  }, []);

  // Thêm effect để đảm bảo active state được set đúng khi dữ liệu thay đổi
  useEffect(() => {
    if (Object.keys(categoriesData).length > 0 && activeGroup) {
      // Đảm bảo active tab có class active
      const activeTab = tabsRef.current?.querySelector(
        `[data-group="${activeGroup}"]`
      );
      if (activeTab && !activeTab.classList.contains("active")) {
        activeTab.classList.add("active");
      }
    }
  }, [categoriesData, activeGroup]);

  // Thêm effect để khởi tạo selector ở vị trí đúng khi component mount
  useEffect(() => {
    if (
      Object.keys(categoriesData).length > 0 &&
      activeGroup &&
      tabsRef.current &&
      selectorRef.current
    ) {
      const activeTab = tabsRef.current.querySelector(
        `[data-group="${activeGroup}"]`
      );
      if (activeTab) {
        const selector = selectorRef.current;
        const targetLeft = (activeTab as HTMLElement).offsetLeft;
        const targetWidth = (activeTab as HTMLElement).offsetWidth;

        // Set vị trí ban đầu cho selector
        selector.style.width = `${targetWidth}px`;
        selector.style.transform = `translateX(${targetLeft}px)`;
      }
    }
  }, [categoriesData, activeGroup]);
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
                style={{
                  transitionDuration: "0.8s",
                  transitionTimingFunction: "cubic-bezier(0.25, 0.1, 0.25, 1)",
                }}
                className="selector"
                ref={selectorRef}
              ></div>
              {Object.keys(moduleData).map((groupKey, index) => (
                <React.Fragment key={groupKey}>
                  <a
                    href={
                      categoriesData[groupKey]?.[0]?.link ||
                      moduleData[groupKey]?.link ||
                      "/default"
                    }
                    style={{ position: "relative" }}
                    className={`${activeGroup === groupKey ? "active" : ""}`}
                    data-group={groupKey}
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
                    <span className="tabs-title">
                      {moduleData[groupKey].title}
                    </span>
                    {activeGroup !== groupKey && (
                      <canvas
                        style={{
                          position: "absolute",
                          top: "2px",
                          left: "2px",
                          right: "2px",
                          bottom: "2px",
                          width: "calc(100% - 4px)",
                          height: "calc(100% - 4px)",
                          zIndex: -1,
                          borderRadius: "48px",
                          overflow: "hidden",
                          pointerEvents: "none",
                        }}
                        className="tabs-bubbles"
                        ref={(el) => {
                          canvasRefs.current[index] = el;
                        }}
                        id="bubbles"
                      ></canvas>
                    )}
                  </a>
                </React.Fragment>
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
