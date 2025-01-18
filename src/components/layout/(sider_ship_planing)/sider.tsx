"use client";
import React, { useEffect, useState } from "react";
import SiderComponents2 from "@/components/siderComponents/sider";
import "./index.scss";
import { DesktopOutlined } from "@ant-design/icons";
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
import { useTranslations } from "next-intl";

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

export default function SiderMain() {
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
  const t = useTranslations("SiderShip");
  const menuMapping: MenuMapping = {
    thiet_lap_quy_luat: {
      icon: <AiOutlineHome />,
      title: t("thiet_lap_quy_luat"),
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

  return (
    <div
      className={`menu-container ${openMenu ? "oppenned" : ""}`}
      style={{
        position: "relative",
        transition: "flex-basis 0.3s ease",
        flexBasis: openMenu ? "0%" : "4.5%",
        marginRight: openMenu ? 0 : 12,
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        color: "white",
        marginLeft: 12,
      }}
    >
      {/* Menu trượt */}
      <div
        className={`menu-slide ${openMenu ? "open" : ""}`}
        style={{
          height: 500,
          zIndex: 2,
          width: "calc(100vw - 32px)",
          backgroundColor: "rgba(0, 0, 0, 0.6)",
          background:
            "linear-gradient(to right,rgba(20, 56, 79, 0.76),rgba(4, 120, 140, 0.76))",
          boxShadow: "0 3px 5px rgba(0, 0, 0, .65)",
          transform: "translate(2px, -0vh)",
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
              phanhe="ship"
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
                        height: 90,
                        borderRadius: 14,
                        backgroundColor: "#2a3663",
                        opacity: 0.85,
                        transform: "translateX(-2.7px)",
                        cursor: "pointer",
                      }}
                      className="hitbox"
                    >
                      <div
                        style={{
                          transform: "translate(-45px, -45px)",
                        }}
                      >
                        <div id="container">
                          <div className="square"></div>
                          <div className="square"></div>
                          <div className="square"></div>
                          <div className="square"></div>
                        </div>
                      </div>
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
