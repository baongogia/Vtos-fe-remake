"use client";
import React, { useEffect, useState } from "react";
import SiderComponents2 from "@/components/siderComponents/sider";
import "./index.scss";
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

export default function SiderCate() {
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
  const t = useTranslations("SiderCategory");
  const menuMapping: MenuMapping = {
    khach_hang: { icon: <AiOutlineTeam />, title: t("customer") },
    chassis: { icon: <IoCarOutline />, title: t("chassis") },
    cang: { icon: <AiOutlineGlobal />, title: t("terminal") },
    thong_tin_cang: {
      icon: <AiOutlineInfoCircle />,
      title: t("terminalInformation"),
    },
    chi_dan_xep_do: { icon: <IoCarOutline />, title: t("loading_guidelines") },
    phuong_tien: { icon: <IoCarOutline />, title: t("transport") },
    huong: { icon: <IoCarOutline />, title: t("direction") },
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
              phanhe="ca"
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
