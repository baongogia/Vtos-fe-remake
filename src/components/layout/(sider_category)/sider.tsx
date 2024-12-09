/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import SiderComponents from "@/components/(siderComponets)/sider";
import "@/components/layout/index.scss";
import { selectPermissions } from "@/lib/store/slices/permissions";
import { createCategoriesData } from "@/utils/client/createCategoriesData";
import { MenuFoldOutlined, MenuUnfoldOutlined } from "@ant-design/icons";
import { Button, Layout, Menu } from "antd";
import { useTranslations } from "next-intl";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import React, { useEffect, useState } from "react";
import {
  AiOutlineBuild,
  AiOutlineCompass,
  AiOutlineGlobal,
  AiOutlineHome,
  AiOutlineInfoCircle,
  AiOutlineProduct,
  AiOutlineProfile,
  AiOutlineShoppingCart,
  AiOutlineSolution,
  AiOutlineTeam,
  AiOutlineTruck,
} from "react-icons/ai";
import { IoCarOutline } from "react-icons/io5";
import { useSelector } from "react-redux";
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
  clearShipInfo: () => void;
}

// const jsonData = {
//   permission: [
//     //Danh mục chung
//     {
//       props: {
//         rsname: "ca/danh_muc_chung/khach_hang",
//         scopes: ["update", "create", "Delete"],
//       },
//     },
//     {
//       props: {
//         rsname: "ca/danh_muc_chung/chassis",
//         scopes: ["View", "update"],
//       },
//     },
//     {
//       props: {
//         rsname: "ca/danh_muc_chung/cang",
//         scopes: ["View", "update", "create", "Delete"],
//       },
//     },
//     {
//       props: {
//         rsname: "ca/danh_muc_chung/thong_tin_cang",
//         scopes: ["View", "update", "create", "Delete"],
//       },
//     },
//     //Container
//     {
//       props: {
//         rsname: "ca/container/phuong_tien",
//         scopes: ["View", "update", "create", "Delete"],
//       },
//     },
//     {
//       props: {
//         rsname: "ca/container/phuong_thuc",
//         scopes: ["View", "update", "create", "Delete"],
//       },
//     },
//     {
//       props: {
//         rsname: "ca/container/phuong_an",
//         scopes: ["View", "update", "create", "Delete"],
//       },
//     },
//     {
//       props: {
//         rsname: "ca/container/kich_co",
//         scopes: ["View", "update", "create", "Delete"],
//       },
//     },
//     {
//       props: {
//         rsname: "ca/container/danh_muc_dung_chung",
//         scopes: ["View", "update", "create", "Delete"],
//       },
//     },
//     //Hàng hóa
//     {
//       props: {
//         rsname: "ca/hang_hoa/loai_hang",
//         scopes: ["View", "update", "create", "Delete"],
//       },
//     },
//     {
//       props: {
//         rsname: "ca/hang_hoa/hang_hoa",
//         scopes: ["View", "update", "create", "Delete"],
//       },
//     },
//     {
//       props: {
//         rsname: "ca/hang_hoa/to_doi",
//         scopes: ["View", "update", "create", "Delete"],
//       },
//     },
//   ],
// };

const SiderCate: React.FC<SiderMainProps> = ({
  collapsed,
  setCollapsed,
  clearShipInfo,
}: {
  collapsed: boolean;
  setCollapsed: React.Dispatch<React.SetStateAction<boolean>>;
  clearShipInfo: () => void;
}) => {
  const router = useRouter();
  const t = useTranslations("SiderCategory");
  const selectSider = useSelector(selectPermissions);
  const { permissions } = selectSider;
  if (!permissions) {
    console.log("Permission cookie is missing.");
    router.push("/");
  }
  // const dispatch = useDispatch();
  // useEffect(() => {
  //   // Dispatch setPermissions action to update the state
  //   // setCookieOBJ("permission", jsonData.permission);
  //   dispatch(setPermissions(jsonData.permission));
  // }, [dispatch]);

  const menuMapping: MenuMapping = {
    khach_hang: { icon: <AiOutlineTeam />, title: t("customer") },
    chassis: { icon: <IoCarOutline />, title: t("chassis") },
    cang: { icon: <AiOutlineGlobal />, title: t("terminal") },
    thong_tin_cang: {
      icon: <AiOutlineInfoCircle />,
      title: t("terminalInformation"),
    },

    phuong_tien: { icon: <IoCarOutline />, title: t("transport") },
    phuong_thuc: { icon: <AiOutlineBuild />, title: t("method") },
    phuong_an: { icon: <AiOutlineSolution />, title: t("plan") },
    kich_co: { icon: <AiOutlineCompass />, title: t("map_size") },
    danh_muc_dung_chung: {
      icon: <AiOutlineProduct />,
      title: t("shared_directory"),
    },

    loai_hang: { icon: <AiOutlineProfile />, title: t("commodity_type") },
    hang_hoa: { icon: <AiOutlineProduct />, title: t("commodity") },
    to_doi: { icon: <AiOutlineTeam />, title: t("worker_team") },
  };

  const groupMapping: GroupMapping = {
    danh_muc_chung: {
      title: t("title_group_1"),
      icon: <AiOutlineHome />,
      order: 1,
    },

    container: {
      title: t("title_group_2"),
      icon: <AiOutlineTruck />,
      order: 2,
    },

    hang_hoa: {
      title: t("title_group_3"),
      icon: <AiOutlineShoppingCart />,
      order: 3,
    },
  };

  const { categoriesData, moduleData } = createCategoriesData(
    permissions,
    groupMapping,
    menuMapping,
    "ca"
  ) as {
    categoriesData: { [key: string]: CategoryData[] };
    moduleData: { [key: string]: ModuleData };
  };

  // const defaultSelectedMenuItem = Object.keys(groupMapping).find(
  //   (key) => groupMapping[key].order === 1
  // );

  // // Lấy title từ groupMapping nếu tìm thấy
  // const defaultTitle = defaultSelectedMenuItem
  //   ? groupMapping[defaultSelectedMenuItem].title
  //   : "";

  // Sử dụng giá trị từ localStorage hoặc defaultTitle
  const [selectedMenuItem, setSelectedMenuItem] = useState<string>(
    ""
    // () => localStorage.getItem("selectedMenuItem") || defaultTitle || ""
  );
  const [hoveredItem, setHoveredItem] = useState<string | null>(null);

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
    localStorage.removeItem("selectedData");
    localStorage.setItem(`activeIndex_${key}`, "0");
    const storageEvent = new Event("localStorageUpdate");
    window.dispatchEvent(storageEvent);
    clearShipInfo(); // Xóa thông tin tàu hiện tại
  };
  const handleCategoryClick = (key: string) => {
    setSelectedMenuItem(key); // Cập nhật selectedMenuItem khi click
    // localStorage.removeItem(`activeIndex_${key}`);
    // Xóa activeIndex liên quan
    clearShipInfo(); // Xóa thông tin tàu hiện tại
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
                  src="https://cehsoft.com/wp-content/uploads/2024/10/logo-cehsoft-120x35-1.png"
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
                    if (moduleData[key].link === null) {
                      handleMouseEnter(key);
                    }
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
          onMouseEnter={() => {
            setHoveredItem(hoveredItem);
          }} // Giữ trạng thái khi hover vào SiderComponents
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

export default SiderCate;
