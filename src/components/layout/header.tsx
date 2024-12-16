import { clearAuthData, selectAuthLogin } from "@/lib/store/slices/loginSlice";
import { logout } from "@/services/sa/api";
import { Breadcrumb, Dropdown, Layout, MenuProps, Modal } from "antd";
import { useTranslations } from "next-intl";
import { useCallback, useEffect, useState } from "react";
import { FaRegUser } from "react-icons/fa";
import { IoMdLogOut, IoMdNotificationsOutline } from "react-icons/io";
import { IoSettingsOutline } from "react-icons/io5";
import { useDispatch, useSelector } from "react-redux";
import { toast } from "react-toastify";
import LocaleSwitcher from "../changeLanguage";
import ChooseCategory from "../chooseCategory";
import ChooseShip from "../modalChooseShip";
import "./index.scss";
/* eslint-disable @typescript-eslint/no-explicit-any */
const { Header } = Layout;
interface Module {
  module_code: string;
  module_name: string;
}
const listModule: Module[] = JSON.parse(`
  [{"module_code": "CA", "module_name": "Category"},
  {"module_code": "OM", "module_name": "Operation Management"},
  {"module_code": "MC", "module_name": "Monitoring and Control"},
  {"module_code": "YARD", "module_name": "Yard Planning"},
  {"module_code": "SHIP", "module_name": "Ship Planning"},
  {"module_code": "CD", "module_name": "Change Data"},
  {"module_code": "BERTH", "module_name": "Berth Planning"},
  {"module_code": "HIS", "module_name": "His Viewer"},
  {"module_code": "RP", "module_name": "Statistical Report"},
  {"module_code": "EDI", "module_name": "Electronic Data Interchange"},
  {"module_code": "SA", "module_name": "System Administrators"}]
`);
interface ShipInfo {
  shipId: string;
  trip?: number;
  year?: number;
  shipName?: string;
  shipBrand?: string;
}
const HeaderMain = ({
  collapsed,
  shipInfo,
  setShipInfo,
}: {
  collapsed: boolean;
  shipInfo: ShipInfo | null;
  setShipInfo: React.Dispatch<React.SetStateAction<ShipInfo | null>>;
}) => {
  const t = useTranslations("HeaderMain");
  const [submoduleName, setSubmoduleName] = useState<string>("");
  const [subCategoryName, setSubCategoryName] = useState<string>("");
  const [category, setCategory] = useState<string>("");
  const [isShipModalOpen, setIsShipModalOpen] = useState(false);
  const handleOpenShipModal = () => {
    setIsShipModalOpen(true);
  };

  const loadShipInfo = useCallback(() => {
    const storageData = localStorage.getItem("selectedData");
    if (storageData) {
      try {
        const parsedData = JSON.parse(storageData);
        if (
          parsedData.shipId &&
          (!shipInfo || parsedData.shipId !== shipInfo.shipId)
        ) {
          setShipInfo({
            shipId: parsedData.shipId,
            trip: parsedData.trip || "",
            year: parsedData.year || "",
            shipName: parsedData.shipName || "",
            shipBrand: parsedData.shipBrand || "",
          });
        }
      } catch (error) {
        console.error("Error parsing localStorage data:", error);
      }
    }
  }, [shipInfo, setShipInfo]);

  const getCookie = (name: string): string | null => {
    const value = `; ${document.cookie}`;
    const parts = value.split(`; ${name}=`);
    if (parts.length === 2) return parts.pop()?.split(";").shift() || null;
    return null;
  };

  const getSubmoduleNameFromCookies = useCallback(() => {
    let savedSubmodule = getCookie("submodule");
    if (savedSubmodule) {
      savedSubmodule = decodeURIComponent(savedSubmodule)
        .replace(/\//g, "")
        .replace(/%2F/g, "");

      const matchedModule = listModule.find(
        (module) =>
          module.module_code.toLowerCase() === savedSubmodule?.toLowerCase()
      );
      if (matchedModule) {
        setSubmoduleName(matchedModule.module_name);
      }
    }
  }, []);
  const findSubCategoryTitle = useCallback(() => {
    const category = localStorage.getItem("selectedMenuItem") || "";
    setCategory(category);

    const activeIndex = parseInt(
      localStorage.getItem(`activeIndex_${category}`) || "0",
      10
    );
    const categoriesData = JSON.parse(
      localStorage.getItem("categoriesData") || "{}"
    );

    if (category && categoriesData[category]?.[activeIndex]) {
      setSubCategoryName(categoriesData[category][activeIndex].title);
    } else {
      setSubCategoryName("");
    }
  }, []);

  useEffect(() => {
    const handleStorageChange = () => {
      getSubmoduleNameFromCookies();
      findSubCategoryTitle();
      loadShipInfo();
    };

    // Initial load
    handleStorageChange();

    // Listen for custom "localStorageUpdate" and "storage" events
    window.addEventListener("localStorageUpdate", handleStorageChange);
    window.addEventListener("storage", handleStorageChange);

    return () => {
      window.removeEventListener("localStorageUpdate", handleStorageChange);
      window.removeEventListener("storage", handleStorageChange);
    };
  }, [loadShipInfo, getSubmoduleNameFromCookies, findSubCategoryTitle]); // Ensure you don't put unnecessary dependencies here

  // Kiểm tra để hiển thị Breadcrumb chỉ với giá trị hợp lệ
  const breadcrumbItems = [
    submoduleName && { title: submoduleName },
    category && { title: category },
    subCategoryName && {
      title: (
        <span style={{ color: "#DDDDDD", fontSize: "16px", fontWeight: "500" }}>
          {subCategoryName}
        </span>
      ),
    },
  ].filter(Boolean); // Lọc những giá trị null/undefined

  const items: MenuProps["items"] = [
    {
      label: (
        <a
          onClick={() => showModal()}
          style={{ display: "block", width: "100%" }}
        >
          {t("category")}
        </a>
      ),
      key: "1",
    },
    {
      label: <a href="/profile">{t("profile")}</a>,
      key: "2",
    },
  ];

  const [isModalOpen, setIsModalOpen] = useState(false);

  const showModal = () => {
    setIsModalOpen(!isModalOpen);
  };

  const handleClose = () => {
    setIsModalOpen(false);
  };

  const dispatch = useDispatch();
  const select = useSelector(selectAuthLogin);
  const handleLogOut = async () => {
    try {
      await logout(select.accessToken, select.refreshToken);
      dispatch(clearAuthData());
      window.location.href = "/";
    } catch (error: any) {
      toast.error(error.response?.data?.message);
    }
  };
  return (
    <>
      <Header
        style={{
          padding: 0,
          margin: collapsed ? "0px 16px 0px 12px" : "0px 12px",
        }}
        className="headerS"
      >
        <div className="headerS__title-left">
          <p>VIETNAM TERMINAL OPERATION SYSTEM</p>
          <span>
            {window.location.pathname !== "/profile" ? (
              <Breadcrumb items={breadcrumbItems as any[]} />
            ) : (
              <Breadcrumb items={[{ title: "User Profile" }]} />
            )}
          </span>
        </div>
        <div className="headerS__title-right">
          <div className="user">
            <FaRegUser size={20} />
            <span>nguyenvana@gmail.com</span>
          </div>

          <LocaleSwitcher />

          <div className="icon">
            <Dropdown
              menu={{ items }}
              trigger={["click"]}
              placement="bottomRight"
              arrow={{ pointAtCenter: true }}
            >
              <IoSettingsOutline size={20} className="icon-setting" />
            </Dropdown>
            <IoMdNotificationsOutline size={20} />
            <IoMdLogOut
              size={20}
              onClick={handleLogOut}
              style={{
                cursor: "pointer",
              }}
            />
          </div>
        </div>
      </Header>
      {shipInfo ? (
        <div
          style={{
            position: "fixed",
            top: "25px",
            left: "880px",
            // display: "flex",
            // justifyContent: "center",
            // alignItems: "center",
            // margin: collapsed ? "0px 16px 0px 250px" : "0px 16px",
          }}
          onClick={handleOpenShipModal}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              // padding: "6px 10px",
              // backgroundColor: "#13A4D9",
              opacity: "0.8",
              // border: "1px solid #5DC9EF",
              color: "white",
              // borderBottomLeftRadius: "10px",
              // borderBottomRightRadius: "10px",
              fontSize: "16px",
              cursor: "pointer",
            }}
          >
            {shipInfo.shipName
              ? `${shipInfo.shipName} - ${shipInfo.shipId}/${shipInfo.year}/${shipInfo.trip}`
              : `Ship planing - ${shipInfo.shipId}/${shipInfo.trip}/${shipInfo.year}`}
          </div>
        </div>
      ) : null}
      <Modal
        title="Chọn phân hệ"
        open={isModalOpen}
        onCancel={handleClose}
        footer={null}
      >
        <ChooseCategory />
      </Modal>
      {isShipModalOpen && (
        <ChooseShip
          hasSelected={!!shipInfo?.shipName}
          onClose={() => setIsShipModalOpen(false)}
          onSelectShip={(ship) => {
            setShipInfo(ship);
            setIsShipModalOpen(false);
          }}
        />
      )}
    </>
  );
};

export default HeaderMain;
