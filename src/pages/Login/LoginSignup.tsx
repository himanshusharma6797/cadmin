import React, { useState, useEffect } from "react";
import {
  Form,
  Input,
  Button,
  Spin,
  message,
} from "antd";
import { getUserPoolData } from "@/actions/auth";
import "../../assets/css/components/loginComponent.scss";
import cadmin from "../../../src/assets/svg/CAdmin.svg";
import { useNavigate } from "react-router-dom";
import CognitoService from "@/utils/cognitoHelper";
import PasswordDetailModal from "@/components/modal/PasswordDetailModal";
import SubmitModal from "@/components/modal/submitModal";
import TextCarousel from "@/components/TextCarousel/TextCarousel";
import { useAuth } from "@/hooks/useAuth";

const LoginSignup: React.FC = () => {
  const navigate = useNavigate();
  const [forgotPasswordFlow, setForgotPasswordFlow] = useState(false);
  const [newPasswordOTPFlow, setNewPasswordOTPFlow] = useState(false);
  const [index, setIndex] = useState(0);
  const [form] = Form.useForm();
  const [formForgotPassword] = Form.useForm();
  const [formForgotConfirmNewPassword] = Form.useForm();
  const [showPasswordDetailModal, setShowPasswordDetailModal] = useState(false);
  const [passwordDetailOkText, setPasswordDetailOkText] = useState<string>("OK");
  
  // Local spinning state for forgot password flows (since they don't use the store)
  const [localSpinning, setLocalSpinning] = useState(false);

  // Using the enhanced auth store
  const { 
    token, 
    authError, 
    isSpinning, // This is for the main login form
    login, 
    resetError, 
    setSpinning 
  } = useAuth();

  const carouselItems = [
    "6 Eye Check Mechanism",
    "Flexible Data Source Integration Options",
    "Global Corporate Actions Data",
    "Corporate Actions Conflict Resolution Made Easy",
  ];

  useEffect(() => {
    _getUserPoolData();
  }, []);

  useEffect(() => {
    let indexValue = 0;
    const timer = setInterval(() => setIndex(indexValue), 5000);
    return () => {
      clearTimeout(timer);
    };
  }, [index]);

  // Handle auth errors from the store
  useEffect(() => {
    if (authError && authError.error) {
      message.error(authError.error);
      resetError();
    }
  }, [authError, resetError]);

  // Handle successful authentication
  useEffect(() => {
    if (token) {
      const params = {
        email: localStorage.getItem("email"),
      };
      (async () => {
        try {
          const response: any = await (window as any).verfiyUser(params);
          if (response?.data?.status === "success") {
            navigate("/dashboard", { replace: true });
          }
        } catch (error) {
          console.error("Error verifying user:", error);
          // Note: Don't set isSpinning to false here as it's managed by the store
        }
      })();
    }
  }, [token, navigate]);

  const _getUserPoolData = async () => {
    try {
      const res = await getUserPoolData();
      const clientId = res.data[2]["Value"];
      const userPoolId = res.data[1]["Value"];
      localStorage.setItem("clientId", clientId);
      localStorage.setItem("userPoolId", userPoolId);
    } catch (error) {
      console.error(error);
    }
  };

  // Main login form submission - uses auth store
  const onFinish = async (formData: any) => {
    const { email, password } = formData;
    navigate("/dashboard", { replace: true });
    setSpinning(true);
    try {
      await login(email, password);
      // The auth store handles all loading states and errors
      // Navigation will be handled by the useEffect above when token is set
    } catch (error) {
      // Error is already handled by the store and useEffect above
      console.error("Login error:", error);
    }
  };

  // Forgot password flows - use local spinning state
  const onSetConfirmForgotPasswordFinish = async (formData: any) => {
    setLocalSpinning(true);
    const otp = String(formData.otp);
    const newPassword = formData.newPassword;
    try {
      await CognitoService.confirmNewForgotPassword({
        otp,
        newPassword,
      });
      setPasswordDetailOkText("Go To Sign In");
      setLocalSpinning(false);
    } catch (error: any) {
      setLocalSpinning(false);
    }
    setShowPasswordDetailModal(true);
    form.resetFields();
  };

  const inputHandler = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { value, maxLength } = e.target;
    if (String(value).length >= maxLength) {
      e.preventDefault();
      return;
    }
  };

  const onFinishForgotPassword = async (formData: any) => {
    setLocalSpinning(true);
    const username = formData.forgotPasswordEmail;
    localStorage.setItem("forgotEmail", username);
    try {
      await CognitoService.forgotPasswordReset({
        username,
      });
      setPasswordDetailOkText("OK");
      setLocalSpinning(false);
    } catch (error: any) {
      setLocalSpinning(false);
    }
    setShowPasswordDetailModal(true);
    formForgotPassword.setFieldsValue({
      forgotPasswordEmail: "",
    });
  };

  const backToLogin = () => {
    setForgotPasswordFlow(false);
    setNewPasswordOTPFlow(false);
    formForgotConfirmNewPassword.resetFields();
    formForgotPassword.resetFields();
  };

  const handlePasswordDetailOkClick = () => {
    if (forgotPasswordFlow) {
      setForgotPasswordFlow(false);
      setNewPasswordOTPFlow(true);
    } else if (newPasswordOTPFlow) {
      setForgotPasswordFlow(false);
      setNewPasswordOTPFlow(false);
    }
    formForgotConfirmNewPassword.resetFields();
    formForgotPassword.resetFields();
    setShowPasswordDetailModal(false);
  };

  return (
    <div className="login_container">
      <SubmitModal isModalVisible={showPasswordDetailModal}>
        <PasswordDetailModal
          status={"passwordDetailTitle"}
          message={"passwordDetailMessage"}
          handleOKButtonText={passwordDetailOkText}
          handlePasswordDetailOkClick={handlePasswordDetailOkClick}
        />
      </SubmitModal>
      <div className="login_image_container DF AIStretch">
        <div>
          {forgotPasswordFlow ? (
            <div className="login_title_container">
              <div className="DF MT90 MB20">
                <img src={cadmin} alt="" />
              </div>
              <div className="MT80">
                <p className="welcomeText MB20">Forget Password </p>
                <p className="welcomeText2 MB20">
                  Enter your registered email address to receive OTP
                </p>
              </div>
              <Form
                className="login_form login DF FFC "
                form={formForgotPassword}
                layout={"vertical"}
                name="registerForgotPassword"
                onFinish={onFinishForgotPassword}
                scrollToFirstError
              >
                <Form.Item
                  name="forgotPasswordEmail"
                  className="login_lable MB0"
                  rules={[
                    {
                      type: "email",
                      message: "Invalid email address",
                    },
                    {
                      required: true,
                      message: "Please input your E-mail!",
                    },
                  ]}
                  label="Email ID"
                >
                  <Input
                    className="login_input"
                    placeholder="Enter E-mail"
                    autoFocus
                  />
                </Form.Item>
                <Form.Item className="login_lable MB0">
                  <p onClick={backToLogin} className="login_form_forgot">
                    Back to Login
                  </p>
                </Form.Item>{" "}
                <Form.Item className="login_lable MB40">
                  <Spin spinning={localSpinning} size="small">
                    <Button className="loginBtn" htmlType="submit">
                      Send OTP
                    </Button>
                  </Spin>
                </Form.Item>
              </Form>
            </div>
          ) : newPasswordOTPFlow ? (
            <div className="login_title_container">
              <div className="DF MT90 MB20">
                <img src={cadmin} alt="" />
              </div>
              <div className="">
                <p className="welcomeText MB10">Set New Password</p>
                <p className="welcomeText2 MB20">
                  Enter otp from your email address
                </p>
              </div>
              <Form
                className="login_form login DF FFC"
                form={formForgotConfirmNewPassword}
                layout={"vertical"}
                name="registerNewPassword"
                onFinish={onSetConfirmForgotPasswordFinish}
              >
                <Form.Item
                  label="OTP"
                  name="otp"
                  className="MB0"
                  rules={[
                    {
                      required: true,
                      message: "OTP cannot be empty",
                    },
                    {
                      pattern: /^[0-9]+$/,
                      message: "OTP must contain only numbers",
                    },
                  ]}
                >
                  <Input
                    onChange={inputHandler}
                    maxLength={6}
                    min={0}
                    className="login_input"
                    autoFocus
                  />
                </Form.Item>
                <Form.Item
                  name="newPassword"
                  label="New Password"
                  className="MB0"
                  rules={[
                    {
                      required: true,
                      message: "Please input your new password!",
                    },
                    {
                      required: true,
                      pattern: new RegExp("(?=.{8,})"),
                      message: "Password should contain minimun 8 characters!",
                    },
                    {
                      required: true,
                      pattern: new RegExp("(?=.*[a-z])"),
                      message:
                        "Password should have atleast 1 lowercase letter",
                    },
                    {
                      required: true,
                      pattern: new RegExp("(?=.*[A-Z])"),
                      message: "Password should have atleast 1 uppcase letter",
                    },
                    {
                      required: true,
                      pattern: new RegExp("(?=.*[0-9])"),
                      message: "Password should have atleast 1 number",
                    },
                    {
                      required: true,
                      pattern: new RegExp(
                        "(?=.*[-_`~!@#$%^&*(){}+=\\\\';:\"\\/?><.,|\\[\\]])"
                      ),
                      message:
                        "Password should have atleast 1 special Character",
                    },
                    ({ getFieldValue }) => ({
                      validator(_, value) {
                        if (!value || getFieldValue("oldPassword") !== value) {
                          return Promise.resolve();
                        }
                        return Promise.reject(
                          new Error(
                            "Old password and New password cannot be same!"
                          )
                        );
                      },
                    }),
                  ]}
                  hasFeedback
                >
                  <Input.Password className="login_input" />
                </Form.Item>
                <Form.Item
                  name="confirmPassword"
                  label="Confirm Password"
                  dependencies={["newPassword"]}
                  className="MB0"
                  hasFeedback
                  rules={[
                    {
                      required: true,
                      message: "Please confirm your new password!",
                    },
                    ({ getFieldValue }) => ({
                      validator(_, value) {
                        if (!value || getFieldValue("newPassword") === value) {
                          return Promise.resolve();
                        }
                        return Promise.reject(
                          new Error("Confirm password do not match!")
                        );
                      },
                    }),
                  ]}
                >
                  <Input.Password className="login_input" />
                </Form.Item>
                <Form.Item className="login_lable MB0">
                  <p onClick={backToLogin} className="login_form_forgot">
                    Back to Login
                  </p>
                </Form.Item>{" "}
                <Form.Item shouldUpdate className="login_lable MB40">
                  <Spin spinning={localSpinning} size="small">
                    <Button className="loginBtn" htmlType="submit">
                      Confirm
                    </Button>
                  </Spin>
                </Form.Item>
              </Form>
            </div>
          ) : (
            <div className="login_title_container">
              <div className="DF MT90 MB20">
                <img src={cadmin} alt="" />
              </div>
              <div className="">
                <p className="welcomeText MB20 MT80">Log in</p>
              </div>
              <Form
                className="login_form login DF FFC"
                form={form}
                layout={"vertical"}
                name="register"
                onFinish={onFinish}
                scrollToFirstError
              >
                <Form.Item
                  name="email"
                  label="Email ID"
                  className="login_lable MB0"
                  rules={[
                    {
                      type: "email",
                      message: "Invalid email address",
                    },
                    {
                      required: true,
                      message: "Please input your E-mail!",
                    },
                  ]}
                >
                  <Input className="login_input" placeholder="Enter E-mail" />
                </Form.Item>
                <Form.Item
                  name="password"
                  label="Password"
                  className="login_lable MB0 MT10"
                  rules={[
                    {
                      required: true,
                      message: "Please input your password!",
                    },
                  ]}
                  hasFeedback
                >
                  <Input.Password
                    className="login_input"
                    placeholder="Enter Password"
                  />
                </Form.Item>
                <Form.Item className="login_lable MB0">
                  <a
                    onClick={() => {
                      // setForgotPasswordFlow(true);
                    }}
                    className="login_form_forgot"
                  >
                    Forgot password?
                  </a>
                </Form.Item>{" "}
                <Form.Item className="login_lable MB40">
                  <Spin spinning={isSpinning} size="small">
                    <Button className="loginBtn" htmlType="submit">
                      Login
                    </Button>
                  </Spin>
                </Form.Item>
              </Form>
            </div>
          )}
        </div>
        <div className="gradient_image_card">
          <div className="DF AIFE H100 W100 PL60">
            <div>
              <div className="gradient_heading DF AIFE noWrap">
                <div>Welcome to </div>
                <div className="ML1">
                  <img src={cadmin} alt="" />
                </div>
              </div>
              <div className="gradient_subheading">
                Corporate Actions Management Redefined
              </div>
              <div className="gradient_text">
                <TextCarousel
                  items={carouselItems}
                  delay={3000}
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginSignup;