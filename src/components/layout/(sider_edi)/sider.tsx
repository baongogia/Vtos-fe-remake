"use client";
import React, { useEffect, useState } from "react";
import SiderComponents2 from "@/components/siderComponents/sider";
import "./index.scss";
import { AiOutlineApi, AiOutlineTool } from "react-icons/ai";
import { GrCatalogOption, GrPlan, GrSystem } from "react-icons/gr";
import { FiAnchor } from "react-icons/fi";
import { MdCallToAction, MdHistory } from "react-icons/md";
import { CiViewList } from "react-icons/ci";
import { BsSend } from "react-icons/bs";
import { TbExchange, TbPackageExport } from "react-icons/tb";
import { ImPaintFormat } from "react-icons/im";
import { FaFileImport } from "react-icons/fa";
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

export default function SiderEDI() {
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
  const t = useTranslations("SiderEDI");
  const menuMapping: MenuMapping = {
    cau_hinh_edi: { icon: <FiAnchor />, title: t("edi_configuration") },
    chuyen_doi_ma: { icon: <TbExchange />, title: t("code_conversion") },
    callsign_by_opr: { icon: <MdCallToAction />, title: t("callsign_by_opr") },
    danh_sach_doi_tac: { icon: <CiViewList />, title: t("partners_list") },
    thiet_lap_gui_edi: { icon: <BsSend />, title: t("edi_submission_setup") },
    dinh_dang_file_edi: {
      icon: <ImPaintFormat />,
      title: t("edi_file_format"),
    },
    xuat_edi_theo_container: {
      icon: <TbPackageExport />,
      title: t("export_edi_by_container"),
    },
    import_edi_bapplie: {
      icon: <FaFileImport />,
      title: t("import_edi_bapplie"),
    },
    lich_su_gui_edi: {
      icon: <MdHistory />,
      title: t("edi_submission_history"),
    },
    xuat_edi_preplan: { icon: <GrPlan />, title: t("export_edi_preplan") },
  };
  const groupMapping: GroupMapping = {
    he_thong: {
      title: t("title_group_1"),
      icon: <GrSystem />,
      order: 1,
    },
    danh_muc: {
      title: t("title_group_2"),
      icon: <GrCatalogOption />,
      order: 2,
    },
    thiet_lap_edi: {
      title: t("title_group_3"),
      icon: <AiOutlineApi />,
      order: 3,
    },
    cong_cu: {
      title: t("title_group_4"),
      icon: <AiOutlineTool />,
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
              phanhe="edi"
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
