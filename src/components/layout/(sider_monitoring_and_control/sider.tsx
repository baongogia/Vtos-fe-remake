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
  AiOutlineCluster,
  AiOutlineDocker,
  AiOutlineDownload,
  AiOutlineEye,
  AiOutlineFileDone,
  AiOutlineGold,
  AiOutlineHome,
  AiOutlineInbox,
  AiOutlineLaptop,
  AiOutlineLineChart,
  AiOutlineMobile,
  AiOutlinePrinter,
  AiOutlineRedo,
  AiOutlineSearch,
  AiOutlineTable,
  AiOutlineTool,
  AiOutlineTruck,
  AiOutlineUpload,
  AiOutlineVideoCamera,
} from "react-icons/ai";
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
//     //BÃI
//     {
//       props: {
//         rsname: "mc/bai/cong_viec_tai_bai",
//         scopes: ["view", "update", "create", "delete"],
//       },
//     },
//     {
//       props: {
//         rsname: "mc/bai/dao_chuyen_tai_bai",
//         scopes: ["view", "update", "create", "delete"],
//       },
//     },
//     {
//       props: {
//         rsname: "mc/bai/giam_sat_bai",
//         scopes: ["view", "update", "create", "delete"],
//       },
//     },
//     {
//       props: {
//         rsname: "mc/bai/cau_hinh_bai",
//         scopes: ["view", "update", "create", "delete"],
//       },
//     },
//     {
//       props: {
//         rsname: "mc/bai/phan_bo_thiet_bi",
//         scopes: ["view", "update", "create", "delete"],
//       },
//     },

//     //Sà lan
//     {
//       props: {
//         rsname: "mc/sa_lan/nhap_sa_lan",
//         scopes: ["view", "update", "create", "delete"],
//       },
//     },
//     {
//       props: {
//         rsname: "mc/sa_lan/xuat_sa_lan",
//         scopes: ["view", "update", "create", "delete"],
//       },
//     },

//     //Tàu
//     {
//       props: {
//         rsname: "mc/tau/cong_viec_cau_tau",
//         scopes: ["view", "update", "create", "delete"],
//       },
//     },
//     {
//       props: {
//         rsname: "mc/tau/giam_sat_container_tren_tau",
//         scopes: ["view", "update", "create", "delete"],
//       },
//     },

//     //CFS
//     {
//       props: {
//         rsname: "mc/cfs/dong_rut_hang",
//         scopes: ["view", "update", "create", "delete"],
//       },
//     },
//     {
//       props: {
//         rsname: "mc/cfs/xac_nhan_lenh_dich_vu",
//         scopes: ["view", "update", "create", "delete"],
//       },
//     },

//     //Truy vấn
//     {
//       props: {
//         rsname: "mc/truy_van",
//         scopes: ["view", "update", "create", "delete"],
//       },
//     },

//     //Cổng
//     {
//       props: {
//         rsname: "mc/cong",
//         scopes: ["view", "update", "create", "delete"],
//       },
//     },

//     //Thiết bị
//     {
//       props: {
//         rsname: "mc/thiet_bi/quan_li_thiet_bi",
//         scopes: ["view", "update", "create", "delete"],
//       },
//     },
//     {
//       props: {
//         rsname: "mc/thiet_bi/gan_dau_keo",
//         scopes: ["view", "update", "create", "delete"],
//       },
//     },
//   ],
// };

// Danh sách các mục với icon và title thay thế

const SiderMC: React.FC<SiderMainProps> = ({
  collapsed,
  setCollapsed,
  clearShipInfo,
}: {
  collapsed: boolean;
  setCollapsed: React.Dispatch<React.SetStateAction<boolean>>;
  clearShipInfo: () => void;
}) => {
  const t = useTranslations("SiderMC");
  const selectSider = useSelector(selectPermissions);
  const { permissions } = selectSider;
  const menuMapping: MenuMapping = {
    //Bãi
    cong_viec_tai_bai: { icon: <AiOutlineFileDone />, title: t("yardJob") },
    dao_chuyen_tai_bai: {
      icon: <AiOutlineRedo />,
      title: t("shiftingYard"),
    },
    giam_sat_bai: {
      icon: <AiOutlineEye />,
      title: t("yardMonitor"),
    },
    cau_hinh_bai: {
      icon: <AiOutlineTool />,
      title: t("yardConfig"),
    },
    phan_bo_thiet_bi: {
      icon: <AiOutlinePrinter />,
      title: t("equipAllocate"),
    },

    //Sà lan
    nhap_sa_lan: {
      icon: <AiOutlineDownload />,
      title: t("bargeImport"),
    },
    xuat_sa_lan: {
      icon: <AiOutlineUpload />,
      title: t("bargeExport"),
    },

    //Tàu
    cong_viec_cau_tau: {
      icon: <AiOutlineCluster />,
      title: t("shipJob"),
    },
    giam_sat_container_tren_tau: {
      icon: <AiOutlineVideoCamera />,
      title: t("containerMonitor"),
    },

    //CFS
    dong_rut_hang: {
      icon: <AiOutlineInbox />,
      title: t("stuffingUnstuffing"),
    },
    xac_nhan_lenh_dich_vu: {
      icon: <AiOutlineLineChart />,
      title: t("confirmService"),
    },

    //Thiết bị
    quan_li_thiet_bi: {
      icon: <AiOutlineMobile />,
      title: t("equipManagement"),
    },
    gan_dau_keo: {
      icon: <AiOutlineTruck />,
      title: t("truckAllocate"),
    },
  };

  const groupMapping: GroupMapping = {
    bai: {
      title: t("title_group_1"),
      icon: <AiOutlineGold />,
      order: 1, // Vị trí thứ 1
    },

    sa_lan: {
      title: t("title_group_2"),
      icon: <AiOutlineTable />,
      order: 2, // Vị trí thứ 2
    },

    tau: {
      title: t("title_group_3"),
      icon: <AiOutlineDocker />,
      order: 3, // Vị trí thứ 3
    },

    cfs: {
      title: t("title_group_4"),
      icon: <AiOutlineAppstore />,
      order: 4, // Vị trí thứ 4
    },

    truy_van: {
      title: t("title_group_5"),
      icon: <AiOutlineSearch />,
      order: 5, // Vị trí thứ 4
    },

    cong: {
      title: t("title_group_6"),
      icon: <AiOutlineHome />,
      order: 6, // Vị trí thứ 4
    },

    thiet_bi: {
      title: t("title_group_7"),
      icon: <AiOutlineLaptop />,
      order: 7, // Vị trí thứ 4
    },
  };

  const { categoriesData, moduleData } = createCategoriesData(
    permissions,
    groupMapping,
    menuMapping,
    "mc"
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
    "" // () => localStorage.getItem("selectedMenuItem") || defaultTitle || ""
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

export default SiderMC;
