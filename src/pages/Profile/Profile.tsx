
import { Col, Row, Form, Input, Button, Typography, Modal, Avatar, Card, Divider, message } from "antd";
import {
  EyeInvisibleOutlined,
  EyeTwoTone,
  RightOutlined,
  InfoCircleOutlined,
  UserOutlined,
  MailOutlined,
  SearchOutlined,
  CalendarOutlined,
  ExclamationCircleOutlined,
} from "@ant-design/icons";
import "../../assets/css/profile.scss";
import { InputNumber } from 'antd';
const { Title, Text } = Typography;
import { useState } from "react";

import LayoutComponent from "@/components/Layout";

type Props = {};

const Profile = ({}: Props) => {
  const [showForm, setShowForm] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDateValidationModalOpen, setIsDateValidationModalOpen] = useState(false);
  
  // Date state management - independent from and to dates
  const [fromDateOffset, setFromDateOffset] = useState(0);
  const [toDateOffset, setToDateOffset] = useState(0);
  
  const toggleForm = () => {
    setShowForm((prev) => !prev);
  };
  
  const showModal = () => {
    setIsModalOpen(true);
  };
  
  const handleOk = () => {
    setIsModalOpen(false);
  };

  const handleDateValidationModalOk = () => {
    setIsDateValidationModalOpen(false);
  };

  // Calculate date based on offset from current date
  
const calculateDate = (offset: number): string => {
  const currentDate = new Date();
  const targetDate = new Date(currentDate);
  targetDate.setDate(currentDate.getDate() + offset);

  const year = targetDate.getFullYear();
  const month = String(targetDate.getMonth() + 1).padStart(2, '0');
  const day = String(targetDate.getDate()).padStart(2, '0');

  return `${year}-${month}-${day}`;
};


  // Validation function to check if from date is greater than to date
  const validateDateRange = (fromOffset: number, toOffset: number) => {
    return fromOffset <= toOffset;
  };

  // Handle from date change - with validation
  const onFromDateChange = (value: number | null) => {
    const newOffset = value || 0;
    
    // Check if new from date is greater than current to date
    if (!validateDateRange(newOffset, toDateOffset)) {
      setIsDateValidationModalOpen(true);
      return; // Don't update the state if validation fails
    }
    
    setFromDateOffset(newOffset);
  };

  // Handle to date change - with validation
  const onToDateChange = (value: number | null) => {
    const newOffset = value || 0;
    
    // Check if new to date is less than current from date
    if (!validateDateRange(fromDateOffset, newOffset)) {
      setIsDateValidationModalOpen(true);
      return; // Don't update the state if validation fails
    }
    
    setToDateOffset(newOffset);
  };

  // Handle update button click
  const handleDateUpdate = () => {
    // Final validation before update
    if (!validateDateRange(fromDateOffset, toDateOffset)) {
      setIsDateValidationModalOpen(true);
      return;
    }
    
    message.success('Date configuration updated successfully!');
  };

  return (
    <LayoutComponent>
      <div className="profileContainer">
        {/* Profile Header Card with Animations */}
        <Card className="headerCardStyle">
          <div className="profileHeader animated-header-container">
            <div className="animated-content-wrapper">
              <Title level={2} className="profileTitle animated-title">
                Cadmin
              </Title>
              <Text className="profileSubtitle animated-subtitle">
                Corporate Actions Administration
              </Text>
            </div>
          </div>
        </Card>

        <Row gutter={[24, 24]}>
          {/* Left Column - User Info */}
          <Col xs={24} md={5} className="leftColumn">
            <Card className="cardStyle profileCard H100 AIFS">
              <div className="userInfoContainer">
                {/* Avatar Section */}
                <div className="userAvatarSection ">
                  <Avatar 
                    size={80} 
                    icon={<UserOutlined />} 
                    className="profileAvatar"
                  />
                </div>

                <div className="userInfoSection">
                  <div className="userInfoHeader">
                    
                      <MailOutlined className="userInfoIcon" />
                     <Title level={5} className="userInfoTitle emailTittle">
                      Email Address
                     </Title>
                    
                  </div>
                  <Text className="userInfoText">
                    v.dhankar@indxx.com
                  </Text>
                </div>

                <div className="userInfoSectionLast">
                  <div className="userInfoHeader">
                    <Title level={5} className="userInfoTitle">
                      Platform Access
                    </Title>
                  </div>
                  <div className="adminBadge">
                    <Text className="adminBadgeText">
                      ADMIN
                    </Text>
                  </div>
                </div>
              </div>
            </Card>
          </Col>

          {/* Right Column - Actions */}
          <Col xs={24} md={19} className="rightColumn">
            {/* Change Password Card */}
            <Card className="cardStyle passwordCard">
              <div className="passwordContainer">
                {/* Header */}
                <div className="passwordHeader">
                  <div className="passwordHeaderLeft">
                    <div className="tittleIcon">
                      <SearchOutlined  className="userInfoIcon"/>
                    <Title level={4} className="passwordTitle">
                      Change Password
                    </Title>
                    </div>
                    <div onClick={showModal} style={{ cursor: 'pointer' }}>
                      <InfoCircleOutlined  className="userInfoIcon"/>
                    </div>
                  </div>
                  
                  <Button
                    type="text"
                    icon={<RightOutlined />}
                    onClick={toggleForm}
                    className={showForm ? "expandButtonRotated" : "expandButton"}
                  />
                </div>

                <Modal
                  title="Password Policy"
                  open={isModalOpen}
                  onOk={handleOk}
                  onCancel={handleOk}
                  footer={[
                    <Button key="ok" type="primary" onClick={handleOk}>
                      OK
                    </Button>
                  ]}
                >
                  <div className="modalContent">
                    <p>• Should contain minimum 8 characters</p>
                    <p>• Should contain at least 1 number</p>
                    <p>• Should contain at least 1 special character (^ $ * . [ ] ( ) ? - " ! @ # % & / \ , : ; | _ ~ ` + = ')</p>
                    <p>• Should contain at least 1 uppercase letter</p>
                    <p>• Should contain at least 1 lowercase letter</p>
                  </div>
                </Modal>

                {/* Date Validation Modal */}
                <Modal
                  title={
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <ExclamationCircleOutlined style={{ color: '#faad14' }} />
                      <span>Invalid Date Range</span>
                    </div>
                  }
                  open={isDateValidationModalOpen}
                  onOk={handleDateValidationModalOk}
                  onCancel={handleDateValidationModalOk}
                  footer={[
                    <Button key="ok" type="primary" onClick={handleDateValidationModalOk}>
                      OK
                    </Button>
                  ]}
                >
                  <div className="modalContent">
                    <p style={{ marginBottom: '8px', fontSize: '14px' }}>
                      <strong>From Date cannot be greater than To Date</strong>
                    </p>
                    <p style={{ marginBottom: '0', fontSize: '13px', color: "#d9d9d9" }}>
                      Please ensure that the From Date is earlier than or equal to the To Date.
                    </p>
                  </div>
                </Modal>

                {/* Divider */}
                <Divider className="customDivider" />

                {/* Form Content Area */}
                <div className="formContentArea">
                  {showForm && (
                    <div className="formContainer">
                      <Form layout="horizontal">
                        <Form.Item className="formItem">
                          <Row align="middle" gutter={16}>
                            <Col span={6} className="labelColumn">
                              <Text strong className="formLabel">
                                Old Password
                              </Text>
                            </Col>
                            <Col span={12}>
                              <Input.Password
                                placeholder="Enter old password"
                                className="passwordInput no-hover-color no-transition"
                                iconRender={(visible) =>
                                  visible ? <EyeTwoTone /> : <EyeInvisibleOutlined />
                                }
                              />
                            </Col>
                          </Row>
                        </Form.Item>
                        
                        <Form.Item className="formItem">
                          <Row align="middle" gutter={16}>
                            <Col span={6} className="labelColumn">
                              <Text strong className="formLabel">
                                New Password
                              </Text>
                            </Col>
                            <Col span={12}>
                              <Input.Password
                                placeholder="Enter new password"
                                className="passwordInput no-hover-color no-transition"
                                iconRender={(visible) =>
                                  visible ? <EyeTwoTone /> : <EyeInvisibleOutlined />
                                }
                              />
                            </Col>
                          </Row>
                        </Form.Item>
                        
                        <Form.Item className="formItemLast">
                          <Row align="middle" gutter={12}>
                            <Col span={6} className="labelColumn">
                              <Text strong className="formLabel">
                                Confirm Password
                              </Text>
                            </Col>
                            <Col span={12}>
                              <Input.Password
                                placeholder="Confirm new password"
                                className="passwordInput no-hover-color no-transition"
                                iconRender={(visible) =>
                                  visible ? <EyeTwoTone /> : <EyeInvisibleOutlined />
                                }
                              />
                            </Col>
                          </Row>
                        </Form.Item>
                        
                        <div className="updateButtonContainer">
                          <Button 
                            type="dashed"
                            className="reload-btn"
                          >
                            Update
                          </Button>
                        </div>
                      </Form>
                    </div>
                  )}
                  
                  {/* Placeholder content to maintain consistent height */}
                  {!showForm && (
                    <div className="placeholderContent">
                      <Text className="placeholderText" style={{color:"white"}}>
                        Click the arrow to expand and change your password
                      </Text>
                    </div>
                  )}
                </div>
              </div>
            </Card>

            {/* Ex Date Configuration Card */}
            <Card className="cardStyle exDateCard">
              <div className="passwordContainer">
                <div className="exDateHeader">
                  <div className="exDateHeaderLeft">
                    <CalendarOutlined  />
                    <Title level={4} className="exDateTitle">
                      Ex Date Configuration
                    </Title>
                  </div>
                  
                  <Button 
                    type="dashed"
                    className="reload-btn"
                    onClick={handleDateUpdate}
                  >
                    Update
                  </Button>
                </div>

                <Divider className="customDivider" />

                {/* Date Configuration Content */}
                <div className="dateConfigContent">
                  <div className="dateInputsContainer">
                    {/* From Date - Left Aligned */}
                    <div className="dateInputGroup">
                      <div className="dateInputWrapper">
                      <Text strong className="dateLabel">From Date:</Text>
                        <InputNumber 
                          min={0} 
                          max={365} 
                          value={fromDateOffset} 
                          onChange={onFromDateChange}
                          className="dateInput"
                          placeholder="Days"
                        />
                        <div className="calculatedDateDisplay">
                          <Text className="calculatedDateText">
                            {calculateDate(fromDateOffset)}
                          </Text>
                        </div>
                      </div>
                    </div>

                    {/* To Date - Right Aligned */}
                    <div className="dateInputGroup-right">
                      <div className="dateInputWrapper">
                      <Text strong className="dateLabel-right">To Date:</Text>
                        <InputNumber 
                          min={0} 
                          max={365} 
                          value={toDateOffset} 
                          onChange={onToDateChange}
                          className="dateInput"
                          placeholder="Days"
                        />
                        <div className="calculatedDateDisplay">
                          <Text className="calculatedDateText">
                            {calculateDate(toDateOffset)}
                          </Text>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </Card>
          </Col>
        </Row>
      </div>
    </LayoutComponent>
  );
};

export default Profile;