"use client";
import React, { useEffect, useState } from "react";
import SiderComponents2 from "@/components/siderComponents/sider";
import "./index.scss";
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

export default function SiderCD() {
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
  const t = useTranslations("SiderCD");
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
              phanhe="cd"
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
