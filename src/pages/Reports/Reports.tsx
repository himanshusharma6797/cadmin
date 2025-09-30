
import { useState, useEffect } from "react";
import { Button, Modal, Select, Row, Col, message } from "antd";
import { DownloadOutlined, SendOutlined } from "@ant-design/icons";
import { PageHeader } from "@ant-design/pro-layout";
import "../../assets/css/common.scss";
import LayoutComponent from "@/components/Layout";
import { AxiosResponse } from "axios";
import { DatePicker } from "antd";
import dayjs from "dayjs";
import customParseFormat from "dayjs/plugin/customParseFormat";

dayjs.extend(customParseFormat);

import { getMethodApi, downloadPostMethodApi } from "@/utils/commonAxios";
import { GET_CA_TYPES, POST_DOWNLOAD_GC } from "@/api/endpoint/endpoints";

const dateFormat = "YYYY/MM/DD";
const { RangePicker } = DatePicker;
type Props = {};

const Reports = ({}: Props) => {
  // Report From state
  const [reportFrom, setReportFrom] = useState("golden copy");

  // Dropdown state
  const [dropdownType, setDropdownType] = useState<
    "dataValidation" | "caTypes"
  >("dataValidation");
  const [caTypesOptions, setCaTypesOptions] = useState<
    { value: string; label: string }[]
  >([]);
  const [loadingCaTypes, setLoadingCaTypes] = useState(false);

  // Selected value for CA Type / Data Validation
  const [currentSearchColumn, setCurrentSearchColumn] = useState("validated");

  // Tenure state
  const [tenure, setTenure] = useState("T+10");

  // Tenure date range state
  const [dateRange, setDateRange] = useState<[dayjs.Dayjs, dayjs.Dayjs]>([
    dayjs(),
    dayjs(),
  ]);

  // Download loading state
  const [isDownloading, setIsDownloading] = useState(false);

  // Modal state
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Handle Report From change
  const handleReportFromChange = (value: string) => {
    setReportFrom(value);

    if (value === "master copy") {
      setDropdownType("caTypes");
      // Don't set any default value for Master Copy - leave it empty
      setCurrentSearchColumn("");
    } else {
      setDropdownType("dataValidation");
      // Set default value for Golden Copy - "validated"
      setCurrentSearchColumn("validated");
    }

    // Reset dependent states
    setDateRange([dayjs(), dayjs()]);
    setTenure("T+10");
  };

  // Handle Tenure change
  const handleTenureChange = (value: string) => {
    const today = dayjs();
    let newRange: [dayjs.Dayjs, dayjs.Dayjs] = [today, today];

    switch (value) {
      case "T+10":
        newRange = [today, today.add(10, "day")];
        break;
      case "T-30":
        newRange = [today.subtract(30, "day"), today];
        break;
      case "T+30":
        newRange = [today, today.add(30, "day")];
        break;
      case "T+1":
        newRange = [today, today.add(1, "day")];
        break;
      default:
        newRange = [today, today];
    }

    setDateRange(newRange);
  };

  // Fetch CA Types when reportFrom is "master copy"
  useEffect(() => {
    if (dropdownType === "caTypes") {
      setLoadingCaTypes(true);

      getMethodApi(GET_CA_TYPES, {})
        .then((response: AxiosResponse) => {
          const options = response.data.results.map((item: any) => ({
            value: item.sub_category, // adjust field names based on backend
            label: item.name,
          }));
          options.unshift({ value: "", label: "All" });
          setCaTypesOptions(options);
        })
        .catch((error: any) => {
          console.error(
            "Error fetching CA Types:",
            error.response?.data || error.message
          );
        })
        .finally(() => {
          setLoadingCaTypes(false);
        });
    }
  }, [dropdownType]);

  // Download handler
  const handleDownload = async () => {
    try {
      setIsDownloading(true);

      // Extract from/to date
      const fromDate = dateRange[0]?.format("YYYY-MM-DD");
      const toDate = dateRange[1]?.format("YYYY-MM-DD");

      // Determine table_flag
      const tableFlag = reportFrom === "master copy" ? "M" : "G";

      // Build params dynamically
      let params: any = {
        from_date: fromDate,
        to_date: toDate,
        export_type: "excel",
        table_flag: tableFlag,
      };

      if (tableFlag === "M") {
        // Master Copy → add ca_type
        params.ca_type = currentSearchColumn;
      } else {
        // Golden Copy → add data_flag
        if (currentSearchColumn === "validated") params.data_flag = "V";
        else if (currentSearchColumn === "invalidated") params.data_flag = "I";
        else params.data_flag = "";
      }

      const response = await downloadPostMethodApi(POST_DOWNLOAD_GC, params);

      if (response.status === 200 && response.data instanceof Blob) {
        const fromDateStr = fromDate || "start";
        const toDateStr = toDate || "end";

        const contentDisposition = response.headers["content-disposition"];
        let filename = `report_${fromDateStr}_to_${toDateStr}.xlsx`;

        if (contentDisposition) {
          const filenameMatch = contentDisposition.match(/filename="?(.+)"?/);
          if (filenameMatch && filenameMatch[1]) {
            filename = filenameMatch[1];
          }
        }

        const url = window.URL.createObjectURL(new Blob([response.data]));
        const link = document.createElement("a");
        link.href = url;
        link.setAttribute("download", filename);
        document.body.appendChild(link);
        link.click();
        link.remove();
        window.URL.revokeObjectURL(url);

        message.success("File downloaded successfully!");
      } else {
        message.error("API error while downloading file.");
      }
    } catch (error) {
      console.error("Download error:", error);
      message.warning("Failed to download file. Please try again.");
    } finally {
      setIsDownloading(false);
    }
  };

  // Modal controls
  // const showModal = () => {
  //   setIsModalOpen(true);
  // };
  const handleOk = () => {
    setIsModalOpen(false);
  };
  const handleCancel = () => {
    setIsModalOpen(false);
  };

  return (
    <>
      <LayoutComponent>
        <PageHeader
          title="Reports"
          onBack={() => {
            // navigate(-1);
          }}
          className="containerAfterHeader formHeader"
          extra={[
            // <Button
            //   className="reload-btn MR20"
            //   key="download-btn-1"
            //   type="dashed"
            //   onClick={showModal}
            // >
            //   <DownloadOutlined className="icon-style" />
            //   Ordinary Dividend
            // </Button>,
            <Button
              key="download-btn-2"
              className="reload-btn"
              onClick={handleDownload}
              type="dashed"
              loading={isDownloading}
            >
              <DownloadOutlined className="icon-style" />
              Download Report
            </Button>,
            <div className="pageDescriptionTable" key="page-description">
              Generate customized report.
            </div>,
          ]}
        />
        {/* Main Body Section */}
        <div className="report-body">
          <Row gutter={24} justify="space-around" align="top" className="PT40">
            {/* Report From */}
            <Col span={6}>
              <div className="heading">
                Report From <span style={{ color: "red" }}>*</span>
              </div>
              <Select
                className="Select"
                defaultValue="golden copy"
                style={{ width: "100%" }}
                onChange={handleReportFromChange}
                options={[
                  { value: "golden copy", label: "Golden Copy" },
                  { value: "master copy", label: "Master Copy" },
                ]}
              />
            </Col>
            {/* Conditionally render Data Validation or CA Types */}
            <Col span={6}>
              {dropdownType === "dataValidation" ? (
                <>
                  <div className="heading">
                    Data Validation <span style={{ color: "red" }}>*</span>
                  </div>
                  <Select
                    className="Select"
                    style={{ width: "100%" }}
                    placeholder="Select Validation Type"
                    value={currentSearchColumn || "validated"} // Default to "validated" for Golden Copy
                    onChange={(value) => setCurrentSearchColumn(value)}
                    options={[
                      { value: "validated", label: "Validated" },
                      { value: "invalidated", label: "Invalidated" },
                      {
                        value: "combined",
                        label: "Combined Validated and Invalidated",
                      },
                    ]}
                  />
                </>
              ) : (
                <>
                  <div className="heading">
                    CA Types <span style={{ color: "red" }}>*</span>
                  </div>
                  <Select
                    placeholder="Select CA Type"
                    className="Select"
                    style={{ width: "100%" }}
                    value={currentSearchColumn || undefined} // No default selection for Master Copy
                    loading={loadingCaTypes}
                    options={caTypesOptions}
                    onChange={(value) => setCurrentSearchColumn(value)}
                  />
                </>
              )}
            </Col>
            {/* Tenure */}
            <Col span={6}>
              <div className="heading">
                Tenure <span style={{ color: "red" }}>*</span>
              </div>
              <Select
                value={tenure}
                className="Select"
                style={{ width: "100%" }}
                onChange={(value) => {
                  setTenure(value);
                  handleTenureChange(value);
                }}
                options={[
                  { value: "T+10", label: "T + 10 Working Days" },
                  { value: "T-30", label: "T - 30 Days" },
                  { value: "T+30", label: "T + 30 Days" },
                  { value: "T+1", label: "T + 1 Days" },
                ]}
              />
              <div style={{ marginTop: 6, fontWeight: 500, color: "white" }}>
                <RangePicker
                  value={dateRange}
                  format={dateFormat}
                  className="customDatePicker"
                  onChange={(dates) => {
                    if (dates)
                      setDateRange(dates as [dayjs.Dayjs, dayjs.Dayjs]);
                  }}
                />
              </div>
            </Col>
          </Row>
        </div>

        {/* Modal */}
        <Modal
          title={<span>Ordinary Dividend</span>}
          className="custom-modal"
          open={isModalOpen}
          onOk={handleOk}
          onCancel={handleCancel}
          width={700}
          footer={[
            <Button type="primary" className="sent-btn">
              <SendOutlined style={{ transform: "rotate(-45deg)" }} /> Send
            </Button>,
          ]}
        >
          <Row gutter={16} style={{ width: "100%" }}>
            <Col span={12}>
              <div className="heading">
                Select Date/Time <span style={{ color: "red" }}>*</span>
              </div>
              <Select
                className="customSelect "
                placeholder="Golden Copy"
                style={{ width: "100%" }}
                options={[
                  { value: "a", label: "Option A" },
                  { value: "b", label: "Option B" },
                ]}
              />
            </Col>
            <Col span={12}>
              <div className="heading">
                Select Files <span style={{ color: "red" }}>*</span>
              </div>
              <Select
                className="customSelect "
                placeholder="Golden Copy"
                style={{ width: "100%" }}
                options={[
                  { value: "x", label: "Option X" },
                  { value: "y", label: "Option Y" },
                ]}
              />
            </Col>
          </Row>
        </Modal>
      </LayoutComponent>
    </>
  );
};

export default Reports;