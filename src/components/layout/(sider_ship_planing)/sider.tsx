/* eslint-disable @typescript-eslint/no-explicit-any */
import SiderComponents from "@/components/(siderComponets)/sider";
import "@/components/layout/index.scss";
import { selectPermissions } from "@/lib/store/slices/permissions";
import { clearShipData } from "@/lib/store/slices/shipDataSlice";
import { createCategoriesData } from "@/utils/client/createCategoriesData";
import { getCookieDECODE } from "@/utils/client/getCookie";
import {
  DesktopOutlined,
  MenuFoldOutlined,
  MenuUnfoldOutlined,
} from "@ant-design/icons";
import { Button, Layout, Menu } from "antd";
import { useTranslations } from "next-intl";
import Image from "next/image";
import Link from "next/link";
import React, { useEffect, useState } from "react";
import {
  AiOutlineApartment,
  AiOutlineBook,
  AiOutlineCalculator,
  AiOutlineCalendar,
  AiOutlineCodepen,
  AiOutlineContacts,
  AiOutlineDropbox,
  AiOutlineEdit,
  AiOutlineFire,
  AiOutlineFolderOpen,
  AiOutlineGroup,
  AiOutlineHome,
  AiOutlineInbox,
  AiOutlinePrinter,
  AiOutlineProfile,
  AiOutlineSchedule,
  AiOutlineSliders,
  AiOutlineTruck,
} from "react-icons/ai";
import { FiInfo } from "react-icons/fi";
import { useDispatch, useSelector } from "react-redux";
const { Sider } = Layout;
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
  };
}

interface SiderMainProps {
  collapsed: boolean;
  setCollapsed: React.Dispatch<React.SetStateAction<boolean>>;
}
//   "Hệ Thống": [
//     {
//       icon: <GiTruck />,
//       title: "Thiết Lập Quy Luật",
//       link: "/ship/he_thong/thiet_lap_quy_luat",
//     },
//   ],
//   "Định Dạng": [
//     {
//       icon: <GiBus />,
//       title: "Thông tin sơ đồ",
//       link: "/ship/dinh_dang/thong_tin_so_do",
//     },
//     {
//       icon: <GiBus />,
//       title: "Thiết kế tàu",
//       link: "/ship/dinh_dang/thiet_ke_tau",
//     },
//     {
//       icon: <GiBus />,
//       title: "Trọng lượng tối đa",
//       link: "/ship/dinh_dang/trong_luong_toi_da",
//     },
//     {
//       icon: <GiBus />,
//       title: "In sơ đồ tàu",
//       link: "/ship/dinh_dang/in_so_do_tau",
//     },
//   ],
//   "Kế Hoạch": [
//     {
//       icon: <GiTruck />,
//       title: "Kế hoạch tàu",
//       link: "/ship/ke_hoach/ke_hoach_tau",
//     },
//     {
//       icon: <GiCarWheel />,
//       title: "Kế hoạch dỡ container",
//       link: "/ship/ke_hoach/ke_hoach_do_container",
//     },
//     {
//       icon: <GiBus />,
//       title: "Kế hoạch xếp container",
//       link: "/ship/ke_hoach/ke_hoach_xep_container",
//     },
//     {
//       icon: <GiBus />,
//       title: "Thống kê kế hoạch xếp dỡ",
//       link: "/ship/ke_hoach/thong_ke_ke_hoach_xep_do",
//     },
//     {
//       icon: <GiBus />,
//       title: "Gán cẩu",
//       link: "/ship/ke_hoach/gan_cau",
//     },
//     {
//       icon: <GiBus />,
//       title: "Cập nhật danh sách container xuất tàu",
//       link: "/ship/ke_hoach/cap_nhat_danh_sach_container_xuat_tau",
//     },
//     {
//       icon: <GiBus />,
//       title: "In kế hoạch",
//       link: "/ship/ke_hoach/in_ke_hoach",
//     },
//     {
//       icon: <GiBus />,
//       title: "CMC",
//       link: "/ship/ke_hoach/CMC",
//     },
//   ],
//   "Pre-Planning": [
//     { icon: <GiTruck />, title: "Pre-Plan 1", link: "/ship/pre-plan-1" },
//     { icon: <GiCarWheel />, title: "Pre-Plan 2", link: "/ship/pre-plan-2" },
//     { icon: <GiBus />, title: "Pre-Plan 3", link: "/ship/pre-plan-3" },
//   ],
// };

// const moduleData = {
//   "Hệ Thống": {
//     title: "Hệ Thống",
//     icon: <PieChartOutlined />,
//     link: null,
//   },
//   "Định Dạng": {
//     title: "Định Dạng",
//     icon: <DesktopOutlined />,
//     link: null,
//   },
//   "Thông tin tàu": {
//     title: "Thông tin tàu", // Moved to position 3
//     icon: <FiInfo />,
//     link: "/ship/thong_tin_tau",
//   },
//   "Kế Hoạch": {
//     title: "Kế Hoạch", // Moved to position 4
//     icon: <UserOutlined />,
//     link: null,
//   },
//   "Pre-Planning": {
//     title: "Pre-Planning", // Moved to position 5
//     icon: <TeamOutlined />,
//     link: null,
//   },
// };
// const jsonData = {
//   permission: [
//     {
//       props: {
//         rsname: "ship/thiet_lap_quy_luat",
//         scopes: ["view", "update", "create", "delete"],
//       },
//     },
//     // {
//     //   props:{rsname: "ship/dinh_dang/thong_tin_so_do",
//     //   scopes: ["view", "update", "create", "delete"],
//     // }},

//     {
//       props: {
//         rsname: "ship/dinh_dang/thiet_ke_tau",
//         scopes: ["view", "update", "create", "delete"],
//       },
//     },
//     {
//       props: {
//         rsname: "ship/dinh_dang/trong_luong_toi_da",
//         scopes: ["view", "update", "create", "delete"],
//       },
//     },
//     {
//       props: {
//         rsname: "ship/dinh_dang/in_so_do_tau",
//         scopes: ["view", "update", "create", "delete"],
//       },
//     },
//     {
//       props: {
//         rsname: "ship/thong_tin_tau",
//         scopes: ["view", "update", "create", "delete"],
//       },
//     },
//     {
//       props: {
//         rsname: "ship/ke_hoach/ke_hoach_tau",
//         scopes: ["view", "update", "create", "delete"],
//       },
//     },
//     {
//       props: {
//         rsname: "ship/ke_hoach/ke_hoach_do_container",
//         scopes: ["view", "update", "create", "delete"],
//       },
//     },
//     {
//       props: {
//         rsname: "ship/ke_hoach/ke_hoach_xep_container",
//         scopes: ["view", "update", "create", "delete"],
//       },
//     },
//     {
//       props: {
//         rsname: "ship/ke_hoach/thong_ke_ke_hoach_xep_do",
//         scopes: ["view", "update", "create", "delete"],
//       },
//     },
//     {
//       props: {
//         rsname: "ship/ke_hoach/gan_cau",
//         scopes: ["view", "update", "create", "delete"],
//       },
//     },
//     {
//       props: {
//         rsname: "ship/ke_hoach/cap_nhat_danh_sach_container_xuat_tau",
//         scopes: ["view", "update", "create", "delete"],
//       },
//     },
//     {
//       props: {
//         rsname: "ship/ke_hoach/in_ke_hoach",
//         scopes: ["view", "update", "create", "delete"],
//       },
//     },
//     {
//       props: {
//         rsname: "ship/ke_hoach/CMC",
//         scopes: ["view", "update", "create", "delete"],
//       },
//     },
//     {
//       props: {
//         rsname: "ship/pre_planning/so_do_pre_plan",
//         scopes: ["view", "update", "create", "delete"],
//       },
//     },
//     {
//       props: {
//         rsname: "ship/pre_planning/danh_sach_pre_plan",
//         scopes: ["view", "update", "create", "delete"],
//       },
//     },
//     {
//       props: {
//         rsname: "ship/pre_planning/group_container_xuat_tau",
//         scopes: ["view", "update", "create", "delete"],
//       },
//     },
//     {
//       props: {
//         rsname: "ship/pre_planning/ke_hoach_pre_plan",
//         scopes: ["view", "update", "create", "delete"],
//       },
//     },
//     {
//       props: {
//         rsname: "OM/dinh_dang/thietketau",
//         scopes: ["view", "update", "create", "delete"],
//       },
//     },
//     {
//       props: {
//         rsname: "YAD/dinh_dang/thietketau",
//         scopes: ["view", "update", "create", "delete"],
//       },
//     },
//     {
//       props: {
//         rsname: "CT/dinh_dang/thietketau",
//         scopes: ["view", "update", "create", "delete"],
//       },
//     },
//     // Các phân hệ khác có thể tiếp tục thêm ở đây...
//   ],
// };

// Danh sách các mục với icon và title thay thế

const SiderMain: React.FC<SiderMainProps> = ({
  collapsed,
  setCollapsed,
}: {
  collapsed: boolean;
  setCollapsed: React.Dispatch<React.SetStateAction<boolean>>;
}) => {
  const t = useTranslations("SiderShip");
  const selectSider = useSelector(selectPermissions);
  const { permissions } = selectSider;
  const menuMapping: MenuMapping = {
    thiet_lap_quy_luat: {
      icon: <AiOutlineHome />,
      title: t("thiet_lap_quy_luat"), // Dịch tiêu đề
    },
    thiet_ke_tau: {
      icon: <AiOutlineEdit />,
      title: t("thiet_ke_tau"),
    },
    trong_luong_toi_da: {
      icon: <AiOutlineTruck />,
      title: t("trong_luong_toi_da"),
    },
    in_so_do_tau: {
      icon: <AiOutlinePrinter />,
      title: t("in_so_do_tau"),
    },
    ke_hoach_tau: {
      icon: <AiOutlineCalendar />,
      title: t("ke_hoach_tau"),
    },
    ke_hoach_do_container: {
      icon: <AiOutlineDropbox />,
      title: t("ke_hoach_do_container"),
    },
    ke_hoach_xep_container: {
      icon: <AiOutlineInbox />,
      title: t("ke_hoach_xep_container"),
    },
    thong_ke_ke_hoach_xep_do: {
      icon: <AiOutlineSliders />,
      title: t("thong_ke_ke_hoach_xep_do"),
    },
    gan_cau: {
      icon: <AiOutlineFire />,
      title: t("gan_cau"),
    },
    in_ke_hoach: {
      icon: <AiOutlinePrinter />,
      title: t("in_ke_hoach"),
    },
    cap_nhat_danh_sach_container_xuat_tau: {
      icon: <AiOutlineFolderOpen />,
      title: t("cap_nhat_danh_sach_container_xuat_tau"),
    },
    CMC: {
      icon: <AiOutlineContacts />,
      title: t("CMC"),
    },
    danh_sach_pre_plan: {
      icon: <AiOutlineBook />,
      title: t("danh_sach_pre_plan"),
    },
    group_container_xuat_tau: {
      icon: <AiOutlineGroup />,
      title: t("group_container_xuat_tau"),
    },
    ke_hoach_pre_plan: {
      icon: <AiOutlineProfile />,
      title: t("ke_hoach_pre_plan"),
    },
    so_do_pre_plan: {
      icon: <AiOutlineApartment />,
      title: t("so_do_pre_plan"),
    },
  };

  const groupMapping: GroupMapping = {
    thiet_lap_quy_luat: {
      title: t("thiet_lap_quy_luat"),
      icon: <DesktopOutlined />,
      order: 1,
    },
    dinh_dang: {
      title: t("dinh_dang"),
      icon: <AiOutlineCodepen />,
      order: 3,
    },
    thong_tin_tau: {
      title: t("thong_tin_tau"),
      icon: <FiInfo />,
      order: 2,
    },
    ke_hoach: {
      title: t("ke_hoach"),
      icon: <AiOutlineSchedule />,
      order: 4,
    },
    pre_planning: {
      title: t("pre_planning"),
      icon: <AiOutlineCalculator />,
      order: 5,
    },
  };

  const { categoriesData, moduleData } = createCategoriesData(
    permissions,
    groupMapping,
    menuMapping,
    "ship"
  ) as {
    categoriesData: { [key: string]: CategoryData[] };
    moduleData: { [key: string]: ModuleData };
  };
  const defaultSelectedMenuItem = Object.keys(groupMapping).find(
    (key) => groupMapping[key].order === 0
  );

  // Lấy title từ groupMapping nếu tìm thấy
  const defaultTitle = defaultSelectedMenuItem
    ? groupMapping[defaultSelectedMenuItem].title
    : "";

  // Sử dụng giá trị từ localStorage hoặc defaultTitle
  const [selectedMenuItem, setSelectedMenuItem] = useState<string>(
    () => localStorage.getItem("selectedMenuItem") || defaultTitle || ""
  );
  const [hoveredItem, setHoveredItem] = useState<string | null>(null);
  const dispatch = useDispatch();
  useEffect(() => {
    localStorage.setItem("selectedMenuItem", selectedMenuItem);
    // Function to remove circular references
    function removeCircularReferences() {
      const seen = new WeakSet(); // Track seen objects to avoid circular references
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
    const storageEvent = new Event("localStorageUpdate");
    window.dispatchEvent(storageEvent);
    try {
      // Use the removeCircularReferences function to handle circular structures
      const dataToStore = JSON.stringify(
        categoriesData,
        removeCircularReferences()
      );
      localStorage.setItem("categoriesData", dataToStore);
    } catch (error) {
      console.error("Error saving categoriesData to localStorage:", error);
    }
  }, [selectedMenuItem, categoriesData]);

  const handleMouseEnter = (key: string) => {
    setHoveredItem(key);
  };

  const handleMouseLeave = () => {
    setHoveredItem(null);
  };
  const handleClick = (key: string) => {
    document.cookie = `_url=${moduleData[key].link}; expires=Fri, 31 Dec 9999 23:59:59 GMT; path=/; secure; SameSite=Strict`;
    setSelectedMenuItem(key); // Cập nhật selectedMenuItem khi click
    // localStorage.removeItem(`activeIndex_${key}`); // Xóa activeIndex liên quan
    Object.keys(localStorage).forEach((key) => {
      if (key.startsWith("activeIndex_")) {
        localStorage.removeItem(key);
      }
    });
    localStorage.setItem(`activeIndex_${key}`, "0");
    const storageEvent = new Event("localStorageUpdate");
    window.dispatchEvent(storageEvent);
    const newUrl = getCookieDECODE("_url");
    // Get current URL from browser
    const currentUrl = window.location.pathname;

    // Extract main sections from URLs
    const getMainSection = (url: string | null) => {
      if (!url) return "";
      const parts = url.split("/");
      return parts.length >= 3 ? parts[2] : "";
    };

    const currentSection = getMainSection(currentUrl);
    const newSection = getMainSection(newUrl);

    // Only clear data if switching between different main sections
    if (currentSection && newSection && currentSection !== newSection) {
      dispatch(clearShipData());
    }
  };
  const handleCategoryClick = (key: string) => {
    setSelectedMenuItem(key); // Cập nhật selectedMenuItem khi click
    // localStorage.removeItem(`activeIndex_${key}`);

    // Xóa activeIndex liên quan
    const newUrl = getCookieDECODE("_url");
    // Get current URL from browser
    const currentUrl = window.location.pathname;

    // Extract main sections from URLs
    const getMainSection = (url: string | null) => {
      if (!url) return "";
      const parts = url.split("/");
      return parts.length >= 3 ? parts[2] : "";
    };

    const currentSection = getMainSection(currentUrl);
    const newSection = getMainSection(newUrl);
    // Only clear data if switching between different main sections
    if (currentSection && newSection && currentSection !== newSection) {
      dispatch(clearShipData());
    }
  };
  return (
    <div>
      <Sider
        trigger={null}
        collapsible
        collapsed={collapsed}
        className={!collapsed ? "sider" : "siderMain"}
        style={{
          background: "#fff",
          textAlign: "center",
          minWidth: `${collapsed ? "71px" : "250px !important"}`,
          height: "100vh",
          position: "relative", // Quan trọng cho layout
          zIndex: "1000",
        }}
      >
        <div
          style={{
            display: "flex",
            position: "relative", // Để đảm bảo SiderComponents không bị ngắt kết nối
          }}
          onMouseLeave={handleMouseLeave} // Xử lý khi rời khỏi toàn bộ khu vực
        >
          <div>
            <div className="logo-layout">
              <div
                style={{
                  textAlign: "right",
                  flexGrow: "1",
                  paddingRight: `${!collapsed ? "20px" : ""}`,
                }}
              >
                <Image
                  src="/assets/logo/logo CEH.png"
                  width={110}
                  height={35.24}
                  alt="CEHSOFT Logo"
                  style={{ display: `${collapsed ? "none" : ""}` }}
                />
              </div>
              <Button
                type="text"
                icon={collapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
                onClick={() => setCollapsed(!collapsed)}
                style={{
                  fontSize: "16px",
                  width: 64,
                  height: 64,
                  padding: "10px 0px ",
                }}
              />
            </div>
            <Menu
              theme="light"
              style={{ width: `${collapsed ? "71px" : "249px"}` }}
              defaultSelectedKeys={["1"]}
              selectedKeys={[selectedMenuItem]}
              mode="inline"
            >
              {Object.keys(moduleData).map((key) => (
                <Menu.Item
                  key={key}
                  icon={moduleData[key].icon}
                  onMouseEnter={() => {
                    if (moduleData[key].link === null) handleMouseEnter(key);
                  }}
                >
                  <Link
                    href={
                      categoriesData[key]?.[0]?.link ||
                      moduleData[key].link ||
                      "/default"
                    }
                    onClick={() => handleClick(key)}
                  >
                    <p>{moduleData[key].title}</p>
                  </Link>
                </Menu.Item>
              ))}
            </Menu>
          </div>
        </div>
      </Sider>
      {hoveredItem && (
        <div
          className={`sider-submenu ${hoveredItem ? "slide-in" : "slide-out"}`}
          style={{
            display: collapsed ? "block" : "none",
            borderRadius: "0px 12px 12px 0px",
          }}
          onMouseEnter={() => setHoveredItem(hoveredItem)} // Giữ trạng thái khi hover vào SiderComponents
          onMouseLeave={handleMouseLeave} // Đặt lại trạng thái khi rời khỏi
        >
          <SiderComponents
            categories={categoriesData[hoveredItem]}
            titleIcon={moduleData[hoveredItem]?.icon}
            titleText={moduleData[hoveredItem]?.title}
            selectedMenuItem={hoveredItem}
            onCategoryClick={handleCategoryClick} // Truyền hàm xuống
          />
        </div>
      )}
    </div>
  );
};

export default SiderMain;
