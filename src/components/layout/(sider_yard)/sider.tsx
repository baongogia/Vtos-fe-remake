"use client";
import React, { useEffect, useState } from "react";
import SiderComponents2 from "@/components/siderComponents/sider";
import "./index.scss";
import {
  AiOutlineBgColors,
  AiOutlineDelete,
  AiOutlineFileAdd,
  AiOutlineHome,
} from "react-icons/ai";
import { GrPlan } from "react-icons/gr";
import { IoMdBoat } from "react-icons/io";
import { FiFilter, FiMap } from "react-icons/fi";
import { MdViewModule } from "react-icons/md";
import { RiMapPin2Line, RiWeightFill } from "react-icons/ri";
import { GiFactory } from "react-icons/gi";
import { FaBoxes, FaDumbbell } from "react-icons/fa";
import { BsMap } from "react-icons/bs";
import { useTranslations } from "next-intl";
import { PiStackLight } from "react-icons/pi";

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
    order?: number;
  };
}

export default function SiderYard() {
  const [openMenu, setOpenMenu] = useState(false);
  useEffect(() => {
    const handleBodyClick = (event: MouseEvent) => {
      const target = event.target as HTMLElement;
      if (!target.closest(".menu-container")) {
        setOpenMenu(false);
      }
    };
    document.body.addEventListener("click", handleBodyClick);
    return () => {
      document.body.removeEventListener("click", handleBodyClick);
    };
  }, []);
  const handleToggleMenu = (event: React.MouseEvent) => {
    event.stopPropagation();
    setOpenMenu((prev) => !prev);
  };
  const t = useTranslations("SiderYard");
  const menuMapping: MenuMapping = {
    dinh_nghia_bai: {
      icon: <FiMap />,
      title: t("yard_define"),
      group: "dinh_nghia",
    },
    dinh_nghia_mau: {
      icon: <AiOutlineBgColors />,
      title: t("color_define"),
      group: "dinh_nghia",
    },
    dinh_nghia_thiet_bi: {
      icon: <GiFactory />,
      title: t("equipment_define"),
      group: "dinh_nghia",
    },
    dinh_nghia_vung_phu: {
      icon: <RiMapPin2Line />,
      title: t("sub_area_define"),
      group: "dinh_nghia",
    },
    nhom_trong_luong: {
      icon: <RiWeightFill />,
      title: t("weight_group"),
      group: "dinh_nghia",
    },
    tieu_chi_gom_nhom: {
      icon: <FiFilter />,
      title: t("group_criteria"),
      group: "dinh_nghia",
    },
    trinh_tu_nang_ha: {
      icon: <FaDumbbell />,
      title: t("lifting_procedure"),
      group: "dinh_nghia",
    },
    lap_pre_planning: {
      icon: <AiOutlineFileAdd />,
      title: t("create_pre_planning"),
      group: "ke_hoach",
      order: 3,
    },
    chon_tau: {
      icon: <IoMdBoat />,
      title: t("select_vessel"),
      group: "ke_hoach",
      order: 1,
    },
    danh_sach_container_theo_vung: {
      icon: <FaBoxes />,
      title: t("container_list_by_area"),
      group: "ke_hoach",
      order: 4,
    },
    hien_thi_toan_block: {
      icon: <MdViewModule />,
      title: t("display_all_blocks"),
      group: "ke_hoach",
      order: 2,
    },
    ke_hoach_vung: {
      icon: <BsMap />,
      title: t("area_plan"),
      group: "ke_hoach",
      order: 5,
    },
    xoa_plan: {
      icon: <AiOutlineDelete />,
      title: t("delete_plan"),
      group: "ke_hoach",
      order: 6,
    },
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
  };
  return (
    <div
      className={`menu-container ${openMenu ? "oppenned" : ""}`}
      style={{
        position: "relative",
        transition: "flex-basis 0.3s ease",
        flexBasis: openMenu ? "0%" : "102px",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        color: "white",
      }}
    >
      {/* Menu trượt */}
      <div
        className={`menu-slide ${openMenu ? "open" : ""}`}
        style={{
          height: 500,
          zIndex: 2,
          width: "calc(100vw)",
          backgroundColor: "rgba(0, 0, 0, 0.6)",
          background:
            "linear-gradient(to right,rgba(20, 56, 79, 0.76),rgba(4, 120, 140, 0.76))",
          boxShadow: "0 3px 5px rgba(0, 0, 0, .65)",
          padding: 12,
          borderBottomLeftRadius: 10,
          borderBottomRightRadius: 10,
          position: "absolute",
          left: 0,
          top: openMenu ? "87%" : "-802%",
          transition: "all 0.5s ease",
        }}
      >
        <div style={{ width: "100%", height: "100%", position: "relative" }}>
          {/* Element */}
          <div
            style={{
              width: "100%",
              height: "100%",
              padding: 12,
              opacity: openMenu ? 1 : 0,
            }}
          >
            <SiderComponents2
              setOpenMenu={setOpenMenu}
              phanhe="yard"
              menuMapping={menuMapping}
              groupMapping={groupMapping}
            />
          </div>

          {/* Button */}
          <div
            style={{
              zIndex: 3,
              position: "absolute",
              top: "110%",
              width: 100,
              height: 100,
              borderRadius: "10%",
              transition: "transform 0.3s ease",
            }}
            onClick={handleToggleMenu}
          >
            <div
              style={{
                width: "100%",
                height: "100%",
                position: "relative",
              }}
            >
              <div
                style={{
                  width: 50,
                  height: 50,
                  position: "absolute",
                  rotate: openMenu ? "0deg" : "-8deg",
                  transition: "all 0.5s ease",
                  animationDelay: "0.5s",
                  left: -10,
                }}
              >
                <div className={`object ${openMenu ? "active" : ""}`}>
                  <div className="object-rope"></div>
                  <div className="object-shape">
                    {/* Hitbox */}
                    <div
                      style={{
                        width: 90,
                        height: 80,
                        borderRadius: 14,
                        background: `linear-gradient(to right, #0d47a1, #1e88e5)`,
                        boxShadow: "0px 4px 4px rgba(0, 0, 0, 0.4)",
                        transform: "translateX(-2.7px)",
                        cursor: "pointer",
                      }}
                      className="hitbox"
                    >
                      <PiStackLight color="#fff" size={60} />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
