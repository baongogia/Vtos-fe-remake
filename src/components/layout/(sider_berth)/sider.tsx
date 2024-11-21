/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import SiderComponents from "@/components/(siderComponets)/sider";
import "@/components/layout/index.scss";
import { createCategoriesData } from "@/utils/client/createCategoriesData";
import { MenuFoldOutlined, MenuUnfoldOutlined } from "@ant-design/icons";
import { Button, Layout, Menu } from "antd";
import { useTranslations } from "next-intl";
import Image from "next/image";
import Link from "next/link";
import React, { useEffect, useState } from "react";
import {
  AiOutlineHome,
  AiOutlineSchedule,
} from "react-icons/ai";
import { GrPlan } from "react-icons/gr";
import { BsJournalBookmark } from "react-icons/bs";
import { IoIosFiling, IoIosList } from "react-icons/io";
import { FiAnchor } from "react-icons/fi";
import { MdOutlineConfirmationNumber, MdOutlineHomeRepairService, MdOutlinePreview, MdTrolley } from "react-icons/md";
import { RiShipLine } from "react-icons/ri";
import { GiCargoCrane } from "react-icons/gi";
import { TbBrandGoogleBigQuery } from "react-icons/tb";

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

const jsonData = {
  permission: [
    //Định nghĩa
    {
      scopes: [
        { id: "560c50e4-c513-42d0-99cd-76e460ee55fd", name: "update" },
        { id: "e15f07fc-a6a3-406e-8057-56eb280375a0", name: "create" },
        { id: "17215afb-cc9f-4293-9a6c-1c642dbdb74e", name: "view" },
        { id: "39b7d4d1-ba2a-49a9-93cf-73bd53088f9f", name: "delete" },
      ],
      status: "PERMIT",
      menu: "berth/dinh_nghia/danh_sach_ben",
      scope: ["view", "update", "create", "delete"],
    },
    {
      scopes: [
        { id: "560c50e4-c513-42d0-99cd-76e460ee55fd", name: "update" },
        { id: "e15f07fc-a6a3-406e-8057-56eb280375a0", name: "create" },
        { id: "17215afb-cc9f-4293-9a6c-1c642dbdb74e", name: "view" },
        { id: "39b7d4d1-ba2a-49a9-93cf-73bd53088f9f", name: "delete" },
      ],
      status: "PERMIT",
      menu: "berth/dinh_nghia/danh_sach_bitt",
      scope: ["view", "update", "create", "delete"],
    },
    {
      scopes: [
        { id: "560c50e4-c513-42d0-99cd-76e460ee55fd", name: "update" },
        { id: "e15f07fc-a6a3-406e-8057-56eb280375a0", name: "create" },
        { id: "17215afb-cc9f-4293-9a6c-1c642dbdb74e", name: "view" },
        { id: "39b7d4d1-ba2a-49a9-93cf-73bd53088f9f", name: "delete" },
      ],
      status: "PERMIT",
      menu: "berth/dinh_nghia/lich_trinh_tau",
      scope: ["view", "update", "create", "delete"],
    },
    {
      scopes: [
        { id: "560c50e4-c513-42d0-99cd-76e460ee55fd", name: "update" },
        { id: "e15f07fc-a6a3-406e-8057-56eb280375a0", name: "create" },
        { id: "17215afb-cc9f-4293-9a6c-1c642dbdb74e", name: "view" },
        { id: "39b7d4d1-ba2a-49a9-93cf-73bd53088f9f", name: "delete" },
      ],
      status: "PERMIT",
      menu: "berth/ke_hoach/dang_ky_cau_ben",
      scope: ["view", "update", "create", "delete"],
    },
    //Container
    {
      scopes: [
        { id: "560c50e4-c513-42d0-99cd-76e460ee55fd", name: "update" },
        { id: "e15f07fc-a6a3-406e-8057-56eb280375a0", name: "create" },
        { id: "17215afb-cc9f-4293-9a6c-1c642dbdb74e", name: "view" },
        { id: "39b7d4d1-ba2a-49a9-93cf-73bd53088f9f", name: "delete" },
      ],
      status: "PERMIT",
      menu: "berth/ke_hoach/thong_tin_tau_cap_ben",
      scope: ["view", "update", "create", "delete"],
    },
    {
      scopes: [
        { id: "560c50e4-c513-42d0-99cd-76e460ee55fd", name: "update" },
        { id: "e15f07fc-a6a3-406e-8057-56eb280375a0", name: "create" },
        { id: "17215afb-cc9f-4293-9a6c-1c642dbdb74e", name: "view" },
        { id: "39b7d4d1-ba2a-49a9-93cf-73bd53088f9f", name: "delete" },
      ],
      status: "PERMIT",
      menu: "berth/ke_hoach/xac_nhan_thong_tin_tau",
      scope: ["view", "update", "create", "delete"],
    },
    {
      scopes: [
        { id: "560c50e4-c513-42d0-99cd-76e460ee55fd", name: "update" },
        { id: "e15f07fc-a6a3-406e-8057-56eb280375a0", name: "create" },
        { id: "17215afb-cc9f-4293-9a6c-1c642dbdb74e", name: "view" },
        { id: "39b7d4d1-ba2a-49a9-93cf-73bd53088f9f", name: "delete" },
      ],
      status: "PERMIT",
      menu: "berth/ke_hoach/khai_bao_tau_cap_cang_khac",
      scope: ["view", "update", "create", "delete"],
    },
    {
      scopes: [
        { id: "560c50e4-c513-42d0-99cd-76e460ee55fd", name: "update" },
        { id: "e15f07fc-a6a3-406e-8057-56eb280375a0", name: "create" },
        { id: "17215afb-cc9f-4293-9a6c-1c642dbdb74e", name: "view" },
        { id: "39b7d4d1-ba2a-49a9-93cf-73bd53088f9f", name: "delete" },
      ],
      status: "PERMIT",
      menu: "berth/ke_hoach/dich_vu_tau",
      scope: ["view", "update", "create", "delete"],
    },
    {
      scopes: [
        { id: "560c50e4-c513-42d0-99cd-76e460ee55fd", name: "update" },
        { id: "e15f07fc-a6a3-406e-8057-56eb280375a0", name: "create" },
        { id: "17215afb-cc9f-4293-9a6c-1c642dbdb74e", name: "view" },
        { id: "39b7d4d1-ba2a-49a9-93cf-73bd53088f9f", name: "delete" },
      ],
      status: "PERMIT",
      menu: "berth/ke_hoach/danh_sach_thong_tin_tau_salan",
      scope: ["view", "update", "create", "delete"],
    },
    //Hàng hóa
    {
      scopes: [
        { id: "560c50e4-c513-42d0-99cd-76e460ee55fd", name: "update" },
        { id: "e15f07fc-a6a3-406e-8057-56eb280375a0", name: "create" },
        { id: "17215afb-cc9f-4293-9a6c-1c642dbdb74e", name: "view" },
        { id: "39b7d4d1-ba2a-49a9-93cf-73bd53088f9f", name: "delete" },
      ],
      status: "PERMIT",
      menu: "berth/truy_van/xem_ke_hoach_ben",
      scope: ["view", "update", "create", "delete"],
    },
    {
      scopes: [
        { id: "560c50e4-c513-42d0-99cd-76e460ee55fd", name: "update" },
        { id: "e15f07fc-a6a3-406e-8057-56eb280375a0", name: "create" },
        { id: "17215afb-cc9f-4293-9a6c-1c642dbdb74e", name: "view" },
        { id: "39b7d4d1-ba2a-49a9-93cf-73bd53088f9f", name: "delete" },
      ],
      status: "PERMIT",
      menu: "berth/truy_van/nhat_ky_theo_doi_sau",
      scope: ["view", "update", "create", "delete"],
    },
  ],
};

const SiderBerth: React.FC<SiderMainProps> = ({
  collapsed,
  setCollapsed,
  clearShipInfo,
}: {
  collapsed: boolean;
  setCollapsed: React.Dispatch<React.SetStateAction<boolean>>;
  clearShipInfo: () => void;
}) => {
  const t = useTranslations("SiderBerth");

  const menuMapping: MenuMapping = {
    danh_sach_ben: { icon: <FiAnchor />, title: t("terminals_list") },
    danh_sach_bitt: { icon: <MdTrolley />, title: t("bitt_list") },
    lich_trinh_tau: { icon: <AiOutlineSchedule />, title: t("train_schedule") },

    dang_ky_cau_ben: { icon: <GiCargoCrane />, title: t("berth_register") },
    thong_tin_tau_cap_ben: { icon: <RiShipLine />, title: t("ship_arrival_information") },
    xac_nhan_thong_tin_tau: { icon: <MdOutlineConfirmationNumber />, title: t("confirm_ship_information") },
    khai_bao_tau_cap_cang_khac: { icon: <IoIosFiling />, title: t("declare_ship_another_port"), },
    dich_vu_tau: { icon: <MdOutlineHomeRepairService />, title: t("train_service"), },
    danh_sach_thong_tin_tau_salan: { icon: <IoIosList />, title: t("ship_barge_information_list"), },

    xem_ke_hoach_ben: { icon: <MdOutlinePreview />, title: t("view_dock_plan") },
    nhat_ky_theo_doi_sau: { icon: <BsJournalBookmark />, title: t("log_follow_up") },
  };

  const groupMapping: GroupMapping = {
    dinh_nghia: {
      title: t("title_group_1"),
      icon: <AiOutlineHome />,
      order: 1,
    },

    ke_hoach: {
      title: t("title_group_2"),
      icon: <GrPlan />,
      order: 2,
    },

    truy_van: {
      title: t("title_group_3"),
      icon: <TbBrandGoogleBigQuery />,
      order: 3,
    },
  };

  const { categoriesData, moduleData } = createCategoriesData(
    jsonData,
    groupMapping,
    menuMapping,
    "berth"
  ) as {
    categoriesData: { [key: string]: CategoryData[] };
    moduleData: { [key: string]: ModuleData };
  };

  const defaultSelectedMenuItem = Object.keys(groupMapping).find(
    (key) => groupMapping[key].order === 1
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

export default SiderBerth;
