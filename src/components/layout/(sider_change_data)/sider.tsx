/* eslint-disable @typescript-eslint/no-explicit-any */
import SiderComponents from "@/components/(siderComponets)/sider";
import "@/components/layout/index.scss";
import { selectPermissions } from "@/lib/store/slices/permissions";
import { createCategoriesData } from "@/utils/client/createCategoriesData";
import { MenuFoldOutlined, MenuUnfoldOutlined } from "@ant-design/icons";
import { Button, Layout, Menu } from "antd";
import { useTranslations } from "next-intl";
import Image from "next/image";
import Link from "next/link";
import React, { useEffect, useState } from "react";
import {
  AiOutlineAppstore,
  AiOutlineAudit,
  AiOutlineBorder,
  AiOutlineFileSync,
  AiOutlineGold,
  AiOutlineHome,
  AiOutlineQrcode,
  AiOutlineRetweet,
  AiOutlineSwap,
  AiOutlineTeam,
} from "react-icons/ai";
import { FaDocker } from "react-icons/fa";
import {
  IoBulbOutline,
  IoRocketOutline,
  IoWarningOutline,
} from "react-icons/io5";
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
//     //Thay đổi
//     {
//       props: {
//         rsname: "cd/thay_doi/thay_doi_cong_viec_cong",
//         scopes: ["view", "update", "create", "delete"],
//       },
//     },
//     {
//       props: {
//         rsname: "cd/thay_doi/thay_doi_cong_viec_bai",
//         scopes: ["view", "update", "create", "delete"],
//       },
//     },
//     {
//       props: {
//         rsname: "cd/thay_doi/thay_doi_cong_viec_tau",
//         scopes: ["view", "update", "create", "delete"],
//       },
//     },
//     {
//       props: {
//         rsname: "cd/thay_doi/thay_doi_hang_khai_thac",
//         scopes: ["view", "update", "create", "delete"],
//       },
//     },
//     {
//       props: {
//         rsname: "cd/thay_doi/quan_ly_tinh_trang_msc",
//         scopes: ["view", "update", "create", "delete"],
//       },
//     },
//     {
//       props: {
//         rsname: "cd/thay_doi/quan_ly_rong",
//         scopes: ["view", "update", "create", "delete"],
//       },
//     },
//     {
//       props: {
//         rsname: "cd/thay_doi/ghi_chu_noi_bo",
//         scopes: ["view", "update", "create", "delete"],
//       },
//     },

//     //container
//     {
//       props: {
//         rsname: "cd/container/thay_doi_danh_sach_container",
//         scopes: ["view", "update", "create", "delete"],
//       },
//     },
//     {
//       props: {
//         rsname: "cd/container/thay_doi_du_lieu_container",
//         scopes: ["view", "update", "create", "delete"],
//       },
//     },
//     {
//       props: {
//         rsname: "cd/container/thay_doi_container_cap_rong",
//         scopes: ["view", "update", "create", "delete"],
//       },
//     },
//     {
//       props: {
//         rsname: "cd/container/giu_container_tai_cang",
//         scopes: ["view", "update", "create", "delete"],
//       },
//     },
//     {
//       props: {
//         rsname: "cd/container/canh_bao_container",
//         scopes: ["view", "update", "create", "delete"],
//       },
//     },
//     {
//       props: {
//         rsname: "cd/container/thay_doi_container_trong_lenh",
//         scopes: ["view", "update", "create", "delete"],
//       },
//     },
//   ],
// };

// Danh sách các mục với icon và title thay thế

const SiderCD: React.FC<SiderMainProps> = ({
  collapsed,
  setCollapsed,
  clearShipInfo,
}: {
  collapsed: boolean;
  setCollapsed: React.Dispatch<React.SetStateAction<boolean>>;
  clearShipInfo: () => void;
}) => {
  const t = useTranslations("SiderCD");
  const selectSider = useSelector(selectPermissions);
  const { permissions } = selectSider;
  const menuMapping: MenuMapping = {
    //thay doi
    thay_doi_cong_viec_cong: {
      icon: <AiOutlineHome />,
      title: t("gateOperationChange"),
    },
    thay_doi_cong_viec_bai: {
      icon: <AiOutlineGold />,
      title: t("yardOperationChange"),
    },
    thay_doi_cong_viec_tau: {
      icon: <FaDocker />,
      title: t("vesselOperationChange"),
    },
    thay_doi_hang_khai_thac: {
      icon: <IoRocketOutline />,
      title: t("operatorChange"),
    },
    quan_ly_tinh_trang_msc: {
      icon: <IoBulbOutline />,
      title: t("mscStatusManagement"),
    },
    quan_ly_rong: {
      icon: <AiOutlineBorder />,
      title: t("emptyManagement"),
    },
    ghi_chu_noi_bo: {
      icon: <AiOutlineAudit />,
      title: t("internalNote"),
    },

    //container
    thay_doi_danh_sach_container: {
      icon: <AiOutlineTeam />,
      title: t("containerListChange"),
    },
    thay_doi_du_lieu_container: {
      icon: <AiOutlineSwap />,
      title: t("containerDataChange"),
    },
    thay_doi_container_cap_rong: {
      icon: <AiOutlineBorder />,
      title: t("emptyContainerReleaseChange"),
    },
    giu_container_tai_cang: {
      icon: <AiOutlineAppstore />,
      title: t("containerHoldAtPort"),
    },
    canh_bao_container: {
      icon: <IoWarningOutline />,
      title: t("containerAlert"),
    },
    thay_doi_container_trong_lenh: {
      icon: <AiOutlineFileSync />,
      title: t("containerChangeInOrder"),
    },
  };

  const groupMapping: GroupMapping = {
    thay_doi: {
      title: t("change"),
      icon: <AiOutlineRetweet />,
      order: 1, // Vị trí thứ 1
    },

    container: {
      title: t("container"),
      icon: <AiOutlineQrcode />,
      order: 2, // Vị trí thứ 2
    },
  };

  const { categoriesData, moduleData } = createCategoriesData(
    permissions,
    groupMapping,
    menuMapping,
    "cd"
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

export default SiderCD;
