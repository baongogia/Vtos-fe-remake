/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import CcheckBox from "@/components/basicUI/CcheckBox";
import CInputLabel from "@/components/basicUI/CInputLabel";
import LayoutContent from "@/components/layoutContent";
import { Button, Col, Form, Row } from "antd";
import { CheckboxProps } from "antd/lib";
import { useTranslations } from "next-intl";
import React, { useCallback, useEffect, useState } from "react";
import { FaRegPenToSquare } from "react-icons/fa6";
import { GrUpdate } from "react-icons/gr";
import { TiCancel } from "react-icons/ti";
import "./index.scss";
import {
  addRegisterVessel,
  addRegisterVoyage,
  deleteVoyage,
  getBerthVessel,
  getVoys,
  updateDeclareShipAnotherPort,
} from "@/services/berth/api";
import CSelectShipName from "@/components/basicUI/CapiSelect/ShipNameSelect";
import { dtoVessel } from "@/model/om/chon_tau/vessel";
import { FilterOperationType } from "@chax-at/prisma-filter-common";
import dayjs from "dayjs";
import {
  dtoRegisterVessel,
  dtoRegisterVoyage,
} from "@/model/berth/ke_hoach/registerVoyage";
import CLaneSelect from "@/components/basicUI/CapiSelect/LaneSelect";
import AutoCompleteWithLabel from "@/components/basicUI/CAutoCompleteLabel";
import useDebounce from "@/hooks/useDebounce";
import CInputNumberLabel from "@/components/basicUI/CInputNumberLabel";
import { showError, showSuccess, showWarning, showInfo } from "@/hooks/useNotification";
import { useWatch } from "antd/es/form/Form";

const DeclareShipAnotherPort: React.FC = () => {
  const t = useTranslations("DeclareShipAnotherPort"); // Use translations for ContainerStatus
  const mes = useTranslations("HandleNotion");
  const [form] = Form.useForm();
  const [shipCDCurrent, setShipCDCurrent] = useState("");
  const [vessel, setVessel] = useState<dtoVessel | undefined>();
  const [voy, setVoy] = useState(""); // Kiểu `voy` là string
  const [vesselScheduleID, setVesselScheduleID] = useState(""); // Kiểu `voy` là string
  const [shipVoyCurrent, setShipVoyCurrent] = useState(""); // Kiểu `voy` là string
  const [voyOptions, setVoyOptions] = useState<
    { value: string; label: string }[]
  >([]);
  const [tauCapCangKhac, setTauCapCangKhac] = useState(false);
  const [isUpdateMode, setIsUpdateMode] = useState(false);
  const [isRegisterMode, setIsRegisterMode] = useState(false);
  const [valueSelect, setValueSelect] = useState("");
  const [isExistingShip, setIsExistingShip] = useState(false);
  const [initialData, setInitialData] = useState<any>(null);

  const handleSelectShip = async (selectedShip: any) => {
    if (!selectedShip) {
      // Nếu là tàu mới hoàn toàn, reset toàn bộ form và state liên quan
      const currentYear = form.getFieldValue("shipYear") || dayjs().year();
      form.setFieldsValue({
        shipCD: "",
        shipVoy: "",
        imVoy: "",
        exVoy: "",
        oprID: "",
        laneCD: "",
        otherPort: "",
        shipYear: currentYear, // Giữ lại năm hiện tại
        // ... các trường khác nếu cần
      });
      setVessel(undefined);
      setShipCDCurrent("");
      setVoy("");
      setVoyOptions([]);
      setValueSelect("");
      setIsUpdateMode(false);
      setIsRegisterMode(false);
      setIsExistingShip(false);
      return;
    }
    form.setFieldsValue({
      shipCD: selectedShip.shipCD,
      shipName: selectedShip.shipName,
      shipYear: form.getFieldValue("shipYear") || selectedShip.shipYear || dayjs().year(),
    });
    setVessel(selectedShip);
    setIsExistingShip(true);
    setVoy("");
    setVoyOptions([]);
    setValueSelect("");
    setIsUpdateMode(false);
    setIsRegisterMode(false);

    // Lưu dữ liệu ban đầu để kiểm tra thay đổi khi update
    setInitialData(form.getFieldsValue());

    // GỌI LUÔN lấy chuyến mới nhất ở đây
    const shipCD = selectedShip.shipCD;
    const shipYear = form.getFieldValue("shipYear") || dayjs().year();
    const shipName = selectedShip.shipName;
    if (shipCD && shipYear && shipName) {
      getMaxShipVoy(shipCD, shipYear).then((maxVoy) => {
        const nextVoy = (maxVoy + 1).toString().padStart(4, "0");
        setVoy(nextVoy);
        form.setFieldsValue({ shipVoy: nextVoy });
      });
    }
    await fetchDataCus();
  };

  const fetchDataCus = useCallback(async () => {
    try {
      const shipName = form.getFieldValue("shipName");
      const shipCD = form.getFieldValue("shipCD");
      const shipYear = form.getFieldValue("shipYear");

      if (!shipName) return;

      const searchFilter: any = [];
      if (shipName) {
        searchFilter.push({
          key: "shipName",
          type: FilterOperationType.IContains,
          value: shipName,
        });
      }

      const responseVessel = await getBerthVessel(searchFilter);
      if (responseVessel.data) {
        const dataVessel = responseVessel.data.data;

        // Lọc dữ liệu để chỉ lấy phần tử có shipName khớp với form
        const filteredVessel = dataVessel.filter(
          (item: any) => item.shipName === shipName
        );

        if (filteredVessel.length > 0) {
          setVessel(filteredVessel[0]); // Lưu thông tin tàu đầu tiên khớp với shipName
          console.log("filteredVessel", filteredVessel[0]);
          form.setFieldsValue({
            shipCD: filteredVessel[0].shipCD,
            oprID: filteredVessel[0].oprID,
            shipYear: filteredVessel[0].shipYear || form.getFieldValue("shipYear") || dayjs().year(),
            laneCD: "",
            exVoy: "",
            imVoy: "",
            otherPort: "",
          });
          showSuccess(mes("successs"));
          console.log("vessel", vessel);
          setShipCDCurrent(filteredVessel[0].shipCD);
          console.log("shipCD" + filteredVessel[0]?.shipCD);

          if (shipYear) {
            const responseVoys = await getVoys(shipCD, shipYear);
            if (responseVoys && responseVoys.data) {
              const dataVoys = responseVoys.data;
              setVesselScheduleID(responseVoys.data[0]?.id); // vesselScheduleID
              setShipVoyCurrent(responseVoys.data[0]?.shipVoy); // vesselScheduleID

              if (Array.isArray(dataVoys) && dataVoys.length > 0) {
                const maxShipVoy = Math.max(
                  ...dataVoys.map((item: any) => parseInt(item.shipVoy, 10))
                ); // Lấy giá trị lớn nhất của shipVoy

                const nextShipVoy = maxShipVoy + 1; // shipVoy mới
                const nextVoy = nextShipVoy.toString().padStart(4, "0");

                // Cập nhật danh sách voyOptions cho dropdown
                const voyDropdownOptions = dataVoys.map((item: any) => ({
                  value: item.shipVoy.toString(),
                  label: item.shipVoy.toString(),
                }));
                setVoyOptions(voyDropdownOptions);

                // Chỉ cập nhật voy nếu khác giá trị hiện tại
                if (voy !== nextVoy) {
                  setVoy(nextVoy); // Cập nhật state
                  form.setFieldsValue({
                    shipVoy: nextVoy, // Đồng bộ với form
                  });
                }
              } else {
                setVoyOptions([]); // Không có dữ liệu voy
                setVoy(""); // Reset voy về rỗng khi không có dữ liệu
                form.setFieldsValue({
                  shipVoy: "",
                });
              }
            } else {
              showError(mes("error.serverInfor"));
              setVoyOptions([]);
              setVoy("");
              form.setFieldsValue({
                shipVoy: "",
              });
            }
          }

          // Cập nhật giá trị oprID vào form
          form.setFieldsValue({
            oprID: filteredVessel[0]?.oprID,
          });
          setTimeout(() => setInitialData(form.getFieldsValue()), 0);
        } else {
          setVoyOptions([]); // Không có dữ liệu voy
          showWarning(mes("nofind")); // Không tìm thấy tàu nào khớp với shipName
        }
      }
    } catch (error: any) {
      showError(error.response?.data || mes("error.uploadData"));
    }
  }, [mes, vessel]);

  const debouncedValue = useDebounce(valueSelect, 500);

  // useEffect xử lý valueSelect
  useEffect(() => {
    // Xử lý khi người dùng thay đổi shipVoy
    const handleShipVoyChange = (valueSelect: string) => {
      // Chỉ cập nhật voy nếu khác giá trị hiện tại
      if (voy !== valueSelect) {
        setVoy(valueSelect); // Cập nhật giá trị `voy`
      }
      const shipName = form.getFieldValue("shipName");

      const exist = voyOptions.some((voy) => voy.value === valueSelect);

      if (shipName && exist) {
        setIsUpdateMode(true);
        setIsRegisterMode(false);
      } else if (shipName && !exist) {
        setIsUpdateMode(false);
        setIsRegisterMode(true);
      } else {
        setIsUpdateMode(false);
        setIsRegisterMode(false);
      }
    };
    handleShipVoyChange(valueSelect);
  }, [debouncedValue, form, voyOptions, valueSelect]);

  const shipYear = useWatch("shipYear", form);
  const shipCD = useWatch("shipCD", form);
  const shipName = useWatch("shipName", form);

  async function getMaxShipVoy(shipCD: string, shipYear: string) {
    let maxVoy = 0;
    const resCurrent = await getVoys(shipCD, shipYear);
    if (resCurrent?.data?.length > 0) {
      maxVoy = Math.max(...resCurrent.data.map((item: any) => parseInt(item.shipVoy, 10)));
    }
    return maxVoy;
  }

  // Khi tạo mới chuyến:
  useEffect(() => {
    if (shipYear && shipCD && shipName) {
      getMaxShipVoy(shipCD, shipYear).then((maxVoy) => {
        const nextVoy = (maxVoy + 1).toString().padStart(4, "0");
        setVoy(nextVoy);
        form.setFieldsValue({ shipVoy: nextVoy });
      });
    }
  }, [shipYear, shipCD, shipName]);

  useEffect(() => {
    fetchDataCus();
  }, []);

  useEffect(() => {
    const currentYear = form.getFieldValue("shipYear");
    if (!currentYear) {
      form.setFieldsValue({ shipYear: dayjs().year() });
    }
  }, [form]);

  useEffect(() => {
    form.setFieldsValue({ shipYear: dayjs().year() });
  }, []);

  const onChange: CheckboxProps["onChange"] = (e) => {
    console.log(`checked = ${e.target.checked}`);
    setTauCapCangKhac(e.target.checked); // Cập nhật trạng thái vgm
  };

  const handleSave = async () => {
    try {
      const formData = form.getFieldsValue();
      // So sánh dữ liệu hiện tại với initialData
      if (initialData) {
        const fields = ["shipName", "shipCD", "shipYear", "shipVoy", "imVoy", "exVoy", "oprID", "laneCD", "otherPort"];
        const isChanged = fields.some((key) => formData[key] !== initialData[key]);
        if (!isChanged) {
          showInfo(mes("info.noChanges"));
          return;
        }
      }
      if (vesselScheduleID) {
        await updateDeclareShipAnotherPort(vesselScheduleID, {
          ...formData,
          vesselScheduleId: vesselScheduleID,
          imVoy: formData.imVoy,
          exVoy: formData.exVoy,
        });
        setInitialData(formData);
        showSuccess(mes("success.updateInfor"));
      } else {
        showWarning(mes("error.undefineUpdateID"));
      }
    } catch (error: any) {
      showError(
        mes("error.updateInfor") + (error.response?.data || error.message)
      );
    }
  };

  const handleCreate = async (formData: any) => {
    try {
      if (!isExistingShip) {
        const vesselData: dtoRegisterVessel = {
          shipName: formData.shipName,
          shipCD: formData.shipCD || "",
        };
        await addRegisterVessel(vesselData);
      }

      // Tiếp tục tạo voyage
      const voyageData: dtoRegisterVoyage = {
        shipCD: formData.shipCD || shipCDCurrent,
        shipYear: formData.shipYear.toString(),
        shipVoy: formData.shipVoy.toString(),
        laneCD: formData.laneCD || null,
        imVoy: formData.imVoy,
        exVoy: formData.exVoy,
        oprCD: formData.oprID,
        tauCapCangKhac: tauCapCangKhac,
      };

      await addRegisterVoyage(voyageData);
      showSuccess(t("registerVessel"));
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    } catch (error) {
      showWarning(t("duplicateShipCD"));
    }
  };

  const handleDelete = async () => {
    try {
      if (shipVoyCurrent) {
        await deleteVoyage(vesselScheduleID); // Gửi dữ liệu theo đúng interface
        showSuccess(mes("success.dataDeleted"));
      } else {
        showError(mes("error.undefineData"));
      }
    } catch (error: any) {
      showError(
        mes("error.deletingDatas") + (error.response?.data || error.message)
      );
    }
  };

  return (
    <div className="declareShipAnotherPort-area">
      <div style={{ display: "flex", gap: "12px" }}>
        <div style={{ width: "100%" }}>
          <LayoutContent
            layoutType={1}
            content1={
              <>
                <Form
                  form={form}
                  name="validateOnly"
                  layout="vertical"
                  className="antd-form"
                >
                  <>
                    <Row gutter={[12, 12]}>
                      <Col className="gutter-row" span={12}>
                        <Form.Item
                          name="shipName"
                          rules={[
                            {
                              required: true,
                              message: t("fillIn") + t("shipName"),
                            },
                          ]}
                        >
                          <CSelectShipName
                            onSelectShip={handleSelectShip}
                            label={t("shipName")}
                            style={{ width: "100%" }}
                            onChange={(value) => {
                              // Reset trạng thái khi người dùng nhập tàu mới
                              if (!value) {
                                setIsExistingShip(false);
                                setVoy("");
                                setVoyOptions([]);
                                setValueSelect("");
                                setIsUpdateMode(false);
                                setIsRegisterMode(false);
                                form.setFieldsValue({
                                  shipCD: "",
                                  oprID: "",
                                  shipVoy: "",
                                });
                              }
                            }}
                          />
                        </Form.Item>
                      </Col>
                      <Col className="gutter-row" span={12}>
                        <Form.Item
                          name="shipCD"
                          rules={[
                            {
                              required: true,
                              message: t("fillIn") + t("shipCode"),
                            },
                          ]}
                        >
                          <CInputLabel label={t("shipCode")} />
                        </Form.Item>
                      </Col>
                    </Row>

                    <>
                      <Row gutter={[12, 12]}>
                        <Col className="gutter-row" span={12}>
                          <Form.Item
                            name="shipYear"
                            rules={[
                              {
                                required: true,
                                message: t("fillIn") + t("shipYear"),
                              },
                            ]}
                          >
                            <CInputNumberLabel
                              label={t("shipYear")}
                              defaultValue={dayjs().year()}
                            />
                          </Form.Item>
                        </Col>
                        <Col className="gutter-row" span={12}>
                          <Form.Item
                            name="shipVoy"
                            rules={[
                              {
                                required: true,
                                message: t("fillIn") + t("shipVoy"),
                              },
                            ]}
                          >
                            <AutoCompleteWithLabel
                              label={t("shipVoy")}
                              value={voy} // Giá trị hiện tại của shipVoy"
                              options={voyOptions} // Dữ liệu dropdown
                              onChange={(value) => {
                                setValueSelect(value);
                                form.setFieldsValue({ shipVoy: value }); // Cập nhật form khi thay đổi
                              }}
                              onSelect={(value) => console.log(value)} // In ra giá trị được chọn
                              // onChange={(e: any) => handleShipVoyChange(parseInt(e.target.value, 10))}
                            />
                          </Form.Item>
                        </Col>
                        <Col className="gutter-row" span={12}>
                          <Form.Item
                            name="imVoy"
                            rules={[
                              {
                                required: true,
                                message: t("fillIn") + t("imVoy"),
                              },
                            ]}
                          >
                            <CInputLabel label={t("imVoy")} />
                          </Form.Item>
                        </Col>
                        <Col className="gutter-row" span={9}>
                          <Form.Item
                            name="exVoy"
                            rules={[
                              {
                                required: true,
                                message: t("fillIn") + t("exVoy"),
                              },
                            ]}
                          >
                            <CInputLabel label={t("exVoy")} />
                          </Form.Item>
                        </Col>
                        <Col className="gutter-row" span={3}>
                          <Form.Item name="otherPort">
                            <CcheckBox
                              onChange={onChange}
                              checked={tauCapCangKhac}
                            >
                              {t("otherPort")}
                            </CcheckBox>
                          </Form.Item>
                        </Col>
                        <Col className="gutter-row" span={12}>
                          <Form.Item
                            name="oprID"
                            rules={[
                              {
                                required: !isExistingShip,
                                message: t("fillIn") + t("operator"),
                              },
                            ]}
                          >
                            <CInputLabel
                              label={t("operator")}
                              disabled={isExistingShip}
                            />
                          </Form.Item>
                        </Col>
                        <Col className="gutter-row" span={12}>
                          <Form.Item
                            name="laneCD"
                            rules={[
                              {
                                required: true,
                                message: t("fillIn") + t("lane"),
                              },
                            ]}
                          >
                            <CLaneSelect
                              label={t("lane")}
                              style={{ width: "100%", height: "36px" }}
                            />
                          </Form.Item>
                        </Col>
                        <div
                          style={{
                            width: "100%",
                            display: "flex",
                            justifyContent: "space-between",
                            padding: "0px 6px",
                          }}
                        >
                          <div>
                            <Form.Item name="update">
                              <Button
                                className="btn-query"
                                htmlType="submit"
                                style={{
                                  width: "100%",
                                  padding: "17px",
                                  border: "1px solid #5DC9EF",
                                  borderRadius: "4px",
                                  fontWeight: "bold",
                                  backgroundColor: "white",
                                  color: "#5DC9EF",
                                  whiteSpace: "nowrap",
                                  flexShrink: 0,
                                }}
                                // disabled={!isUpdateMode} // Chỉ active nếu isUpdateMode = true
                                onClick={handleSave} // Gọi hàm update
                              >
                                <GrUpdate size={20} />
                                {t("update")}
                              </Button>
                            </Form.Item>
                          </div>

                          <div style={{ display: "flex", gap: "12px" }}>
                            <div>
                              <Form.Item name="">
                                <Button
                                  className="btn-query"
                                  htmlType="submit"
                                  style={{
                                    width: "100%",
                                    padding: "17px",
                                    border: "1px solid #D83232",
                                    borderRadius: "4px",
                                    fontWeight: "bold",
                                    backgroundColor: "white",
                                    color: "#D83232",
                                    whiteSpace: "nowrap",
                                    flexShrink: 0,
                                  }}
                                  disabled={!isUpdateMode} // Chỉ active nếu isUpdateMode = true
                                  onClick={handleDelete} // Gọi hàm update
                                >
                                  <TiCancel size={20} />
                                  {t("cancelVoy")}
                                </Button>
                              </Form.Item>
                            </div>
                            <div>
                              <Form.Item name="save">
                                <Button
                                  className="btn-register"
                                  htmlType="submit"
                                  style={{
                                    width: "100%",
                                    padding: "17px",
                                    border: "1px solid #5DC9EF",
                                    borderRadius: "4px",
                                    fontWeight: "bold",
                                    backgroundColor: "#5DC9EF",
                                    color: "white",
                                    whiteSpace: "nowrap",
                                    flexShrink: 0,
                                  }}
                                  disabled={!isRegisterMode} // Chỉ active nếu isRegisterMode = true
                                  onClick={() => {
                                    form
                                      .validateFields()
                                      .then((formData) => {
                                        handleCreate(formData); 
                                      })
                                      .catch(() => {
                                        showWarning(
                                          mes("error.invalidData")
                                        );
                                      });
                                  }}
                                >
                                  <FaRegPenToSquare size={20} />
                                  {t("RegisterVoy")}
                                </Button>
                              </Form.Item>
                            </div>
                          </div>
                        </div>
                      </Row>
                    </>
                  </>
                </Form>
              </>
            }
          />
        </div>
      </div>
    </div>
  );
};

export default DeclareShipAnotherPort;
