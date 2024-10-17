"use client";
import React, { useState } from "react";
import "./index.scss";
import { Col, Row } from "antd";
import LoadingTruck from "@/components/loading";
import { useRouter } from "next/navigation";
import { AiOutlineLeftCircle } from "react-icons/ai";
function ChooseCategory() {
  const listModule = JSON.parse(
    `[{\"module_code\": \"CA\", \"module_name\": \"Category\"},{\"module_code\": \"OM\", \"module_name\": \"Operation Management\"},{\"module_code\": \"MC\", \"module_name\": \"Monitoring and Control\"},{\"module_code\": \"YARD\", \"module_name\": \"Yard Planning\"}, {\"module_code\": \"SHIP\", \"module_name\": \"Ship Planning\"},{\"module_code\": \"CD\", \"module_name\": \"Change Data\"},{\"module_code\": \"BERTH\", \"module_name\": \"Berth Planning\"}, {\"module_code\": \"HIS\", \"module_name\": \"His Viewer\"},{\"module_code\": \"RP\", \"module_name\": \"Report\"},{\"module_code\": \"EDI\", \"module_name\": \"Electronic Data Interchange\"}]`
  );

  const [loading, setLoading] = useState(false);

  // Hàm xóa cookie
  const deleteCookie = (cookieName: string) => {
    document.cookie = `${cookieName}=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;`;
  };
  const router = useRouter();
  // Hàm điều hướng và xử lý loading
  const handleClick = async (module: string) => {
    console.log(module);
    deleteCookie("submodule");
    localStorage.removeItem("selectedMenuItem");
    localStorage.removeItem("siderCollapsed");

    setLoading(true);
    switch (module) {
      case "SHIP":
        router.push("/ship/he_thong/thiet_lap_quy_luat");
        break;
      case "CA":
        router.push("/category/quan_ly");
        break;
      case "OM":
        router.push("/om/tau_ben/xem_ke_hoach_ben");
        break;
      case "MC":
        router.push("/monitoring/quan-ly");
        break;
      case "YARD":
        router.push("/yard/quan-ly");
        break;
      case "CD":
        router.push("/change-data/quan-ly");
        break;
      case "BERTH":
        router.push("/berth/quan-ly");
        break;
      case "HIS":
        router.push("/his-viewer/quan-ly");
        break;
      case "RP":
        router.push("/report/quan-ly");
        break;
      case "EDI":
        router.push("/edi/quan-ly");
        break;
      default:
        console.log("No matching module");
        setLoading(false); // Nếu không có module phù hợp
        return;
    }

    // Ngừng loading sau khi chuyển hướng
    setLoading(false);
  };

  return (
    <>
      {loading ? (
        <div>
          <LoadingTruck />
        </div>
      ) : (
        <div>
          <div className="antd-box">
            <div className="antd-box__header">
              <a href="/login" className="antd-box__header-icon">
                <AiOutlineLeftCircle size={24} color="#128DBA" />
              </a>
              <div className="antd-box__title">
                <p className="antd-box__text">Chọn phân hệ</p>
                <p className="antd-box__text-sub">
                  Vui lòng chọn phân hệ muốn truy cập
                </p>
              </div>
            </div>

            <Row className="antd-box__row" gutter={60}>
              {listModule.map((module, index: number) => (
                <Col
                  className="gutter-row"
                  span={12}
                  style={{ marginBottom: "60px" }}
                  key={index}
                  onClick={() => handleClick(module.module_code)}
                >
                  <div className="antd-box__map">{module.module_name}</div>
                </Col>
              ))}
            </Row>
          </div>
        </div>
      )}
    </>
  );
}

export default ChooseCategory;
