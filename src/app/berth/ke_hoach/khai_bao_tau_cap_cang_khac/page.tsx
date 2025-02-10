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
import { toast } from "react-toastify";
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
import useDebounce from "@/hook/useDebounce";
import CInputNumberLabel from "@/components/basicUI/CInputNumberLabel";

const DeclareShipAnotherPort: React.FC = () => {
  const t = useTranslations("DeclareShipAnotherPort"); // Use translations for ContainerStatus
  const mes = useTranslations("HandleNotion");
  const [form] = Form.useForm();
  const [shipCDCurrent, setShipCDCurrent] = useState("");
  const [vessel, setVessel] = useState<dtoVessel | undefined>();
  const [voy, setVoy] = useState<string>(""); // Kiểu `voy` là string
  const [vesselScheduleID, setVesselScheduleID] = useState(""); // Kiểu `voy` là string
  const [shipVoyCurrent, setShipVoyCurrent] = useState(""); // Kiểu `voy` là string
  const [voyOptions, setVoyOptions] = useState<
    { value: string; label: string }[]
  >([]);
  const [tauCapCangKhac, setTauCapCangKhac] = useState(false);
  const [isUpdateMode, setIsUpdateMode] = useState(false);
  const [isRegisterMode, setIsRegisterMode] = useState(false);
  const [valueSelect, setValueSelect] = useState("");

  const handleSelectShip = (selectedShip: any) => {
    form.setFieldsValue({
      shipCD: selectedShip.shipCD,
      shipVoy: selectedShip.shipVoy,
    });
    setVessel(selectedShip);
    // await fetchDataCus(); // Gọi hàm fetch để cập nhật dữ liệu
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
          toast.success(mes("successs"));
          console.log("vessel" + vessel);
          setShipCDCurrent(filteredVessel[0].shipCD);
          console.log("shipCD" + filteredVessel[0]?.shipCD);

          if (shipYear) {
            const responseVoys = await getVoys(shipCD, shipYear);

            if (responseVoys && responseVoys.data) {
              const dataVoys = responseVoys.data;
              setVesselScheduleID(responseVoys.data[0]?.id); // vesselScheduleID
              console.log("vesselScheduleID", vesselScheduleID);
              setShipVoyCurrent(responseVoys.data[0]?.shipVoy); // vesselScheduleID

              if (Array.isArray(dataVoys) && dataVoys.length > 0) {
                const maxShipVoy = Math.max(
                  ...dataVoys.map((item: any) => parseInt(item.shipVoy, 10))
                ); // Lấy giá trị lớn nhất của shipVoy

                const nextShipVoy = maxShipVoy + 1; // shipVoy mới
                const nextVoy = nextShipVoy.toString();

                // Cập nhật danh sách voyOptions cho dropdown
                const voyDropdownOptions = dataVoys.map((item: any) => ({
                  value: item.shipVoy.toString(),
                  label: item.shipVoy.toString(),
                }));
                setVoyOptions(voyDropdownOptions);

                setVoy(nextVoy); // Cập nhật state
                form.setFieldsValue({
                  shipVoy: nextVoy, // Đồng bộ với form
                });
                console.log("nextVoy" + nextVoy);
              } else {
                const defaultVoy = "1"; // Giá trị mặc định
                setVoy(defaultVoy);
                form.setFieldsValue({
                  shipVoy: defaultVoy,
                });
              }
            } else {
              toast.error(mes("error.serverInfor"));
            }
          }

          // Cập nhật giá trị oprID vào form
          form.setFieldsValue({
            oprID: filteredVessel[0]?.oprID,
          });
          console.log("oprID", filteredVessel[0]?.oprID);
        } else {
          toast.warning(mes("nofind")); // Không tìm thấy tàu nào khớp với shipName
        }
      }
    } catch (error: any) {
      toast.error(error.response?.data || mes("error.uploadData"));
    }
  }, [mes, form]);

  const debouncedValue = useDebounce(valueSelect, 500);
  console.log("debouncedValue" + debouncedValue);

  useEffect(() => {
    // Xử lý khi người dùng thay đổi shipVoy
    const handleShipVoyChange = (valueSelect: string) => {
      setVoy(valueSelect); // Cập nhật giá trị `voy`
      const shipName = form.getFieldValue("shipName");

      const exist = voyOptions.some((voy) => voy.value === valueSelect);

      if (shipName && exist) {
        // Cả `shipName` và `valueSelect` đều có => Update/Delete chế độ
        setIsUpdateMode(true);
        setIsRegisterMode(false);
      } else if (shipName && !exist) {
        // Chỉ có `shipName`, không có `shipVoy` => Đăng ký chế độ
        setIsUpdateMode(false);
        setIsRegisterMode(true);
      } else {
        // Không có dữ liệu hoặc không khớp => Disable tất cả nút
        setIsUpdateMode(false);
        setIsRegisterMode(false);
      }

      form.setFieldsValue({
        shipVoy: valueSelect, // Đồng bộ với form
      });
    };
    handleShipVoyChange(valueSelect);
  }, [debouncedValue]);

  useEffect(() => {
    fetchDataCus();
  }, [
    form.getFieldValue("shipName"),
    form.getFieldValue("shipYear"),
    fetchDataCus,
  ]);

  useEffect(() => {
    form.setFieldsValue({ shipVoy: voy });
  }, [voy, form]);

  const onChange: CheckboxProps["onChange"] = (e) => {
    console.log(`checked = ${e.target.checked}`);
    setTauCapCangKhac(e.target.checked); // Cập nhật trạng thái vgm
  };

  const handleSave = async () => {
    try {
      const formData = form.getFieldsValue();
      if (vesselScheduleID) {
        await updateDeclareShipAnotherPort(vesselScheduleID, {
          ...formData,
          vesselScheduleId: vesselScheduleID,
          imVoy: formData.imVoy,
          exVoy: formData.exVoy,
        });

        await toast.success(mes("success.updateInfor"));
      } else {
        toast.error(mes("error.undefineUpdateID"));
      }
    } catch (error: any) {
      toast.error(
        mes("error.updateInfor") + (error.response?.data || error.message)
      );
    }
  };

  const handleCreate = async () => {
    try {
      const formData = form.getFieldsValue();
      const shipName = formData.shipName;

      if (!shipName) {
        toast.error(mes("error.shipNameRequired"));
        return;
      }

      // Kiểm tra nếu không có `shipCDCurrent`, tạo mới vessel trước
      if (!shipCDCurrent) {
        const vesselData: dtoRegisterVessel = {
          shipName: formData.shipName,
          shipCD: formData.shipCD || "",
        };

        const response = await addRegisterVessel(vesselData);
        if (response && response.data) {
          setShipCDCurrent(response.data.shipCD);
          toast.success(mes("success.registerVessel"));
        } else {
          toast.error(mes("error.registerVessel"));
          return;
        }
      }

      // Tiếp tục tạo `voyage`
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
      toast.success(mes("success.registerVoyage"));
    } catch (error: any) {
      toast.error(
        mes("error.updateInfor") + (error.response?.data || error.message)
      );
    }
  };

  const handleDelete = async () => {
    try {
      if (shipVoyCurrent) {
        await deleteVoyage(vesselScheduleID); // Gửi dữ liệu theo đúng interface
        toast.success(mes("success.dataDeleted"));
      } else {
        toast.error(mes("error.undefineData"));
      }
    } catch (error: any) {
      toast.error(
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
                  {(vessel ? [vessel] : [{}]).slice(0, 1).map((item, index) => (
                    <>
                      <Row gutter={[12, 12]} key={index}>
                        <Col className="gutter-row" span={12}>
                          <Form.Item name="shipName">
                            <CSelectShipName
                              onSelectShip={handleSelectShip}
                              label={t("shipName")}
                              style={{ width: "100%" }}
                            />
                          </Form.Item>
                        </Col>
                        <Col className="gutter-row" span={12}>
                          <Form.Item name="shipCD">
                            <CInputLabel label={t("shipCode")} />
                          </Form.Item>
                        </Col>
                      </Row>

                      {(voy ? [voy] : [{}]).slice(0, 1).map((item, index) => (
                        <>
                          <Row gutter={[12, 12]} key={index}>
                            <Col className="gutter-row" span={12}>
                              <Form.Item
                                name="shipYear"
                                initialValue={dayjs().year()} // Set giá trị mặc định là năm hiện tại
                              >
                                <CInputNumberLabel label={t("shipYear")} />
                              </Form.Item>
                            </Col>
                            <Col className="gutter-row" span={12}>
                              <Form.Item name="shipVoy">
                                <AutoCompleteWithLabel
                                  label={t("shipVoy")}
                                  value={form.getFieldValue("shipVoy")} // Đồng bộ giá trị trực tiếp từ form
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
                                // rules={[
                                //   {
                                //     required: true,
                                //     message: t("fillIn") + t("imVoy"),
                                //   },
                                // ]}
                              >
                                <CInputLabel label={t("imVoy")} />
                              </Form.Item>
                            </Col>
                            <Col className="gutter-row" span={9}>
                              <Form.Item
                                name="exVoy"
                                // rules={[
                                //   {
                                //     required: true,
                                //     message: t("fillIn") + t("exVoy"),
                                //   },
                                // ]}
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
                              <Form.Item name="oprID">
                                <CInputLabel label={t("operator")} />
                              </Form.Item>
                            </Col>
                            <Col className="gutter-row" span={12}>
                              <Form.Item name="laneCD">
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
                                    disabled={!isUpdateMode} // Chỉ active nếu isUpdateMode = true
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
                                      onClick={handleCreate} // Gọi hàm đăng ký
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
                      ))}
                    </>
                  ))}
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
