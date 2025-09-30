import {
    AuthenticationDetails,
    CognitoUserPool,
    CognitoUser,
    CognitoRefreshToken,
  } from "amazon-cognito-identity-js";
  
  interface LoginParams {
    email: string;
    password: string;
  }
  
  interface SetNewPasswordParams {
    oldPassword: string;
    newPassword: string;
  }
  
  interface ConfirmNewForgotPasswordParams {
    otp: string;
    newPassword: string;
  }
  
  interface ForgotPasswordResetParams {
    username: string;
  }
  
  let userPool: CognitoUserPool | null = null;
  
  const setUserPool = (): void => {
    if (!userPool) {
      const userPoolId = localStorage.getItem("userPoolId");
      const clientId = localStorage.getItem("clientId");
      if (userPoolId && clientId) {
        userPool = new CognitoUserPool({
          UserPoolId: userPoolId,
          ClientId: clientId,
        });
      }
    }
  };
  
  const login = ({ email, password }: LoginParams): Promise<any> => {
    setUserPool();
    const cognitoUser = new CognitoUser({
      Username: email,
      Pool: userPool!,
    });
  
    const authenticationDetails = new AuthenticationDetails({
      Username: email,
      Password: password,
    });
  
    return new Promise((success, error) => {
      cognitoUser.authenticateUser(authenticationDetails, {
        onSuccess: (result) => {
          success(result);
        },
  
        onFailure: (err) => {
          error(err);
        },
      });
    });
  };
  
  const setNewPassword = async ({ oldPassword, newPassword }: SetNewPasswordParams): Promise<any> => {
    const cognitoUser = getCurrentUser();
  
    return new Promise((success, error) => {
      // cognitoUser.getSession((err : any, session : any) => {
      cognitoUser.getSession((err : any) => {
        if (err) {
          error(err.message);
          return err.message;
        }
        cognitoUser.changePassword(
          oldPassword,
          newPassword,
          (err, result) => {
            if (err) {
              error(err.message);
              return err.message;
            }
            success(result);
          }
        );
      });
    });
  };
  
  const confirmNewForgotPassword = ({ otp, newPassword }: ConfirmNewForgotPasswordParams): Promise<any> => {
    setUserPool();
    const cognitoUser = new CognitoUser({
      Username: localStorage.getItem("forgotEmail")!,
      Pool: userPool!,
    });
  
    return new Promise((success, error) => {
      cognitoUser.confirmPassword(otp, newPassword, {
        onSuccess: (result) => {
          success(result);
        },
  
        onFailure: (err) => {
          error(err);
        },
      });
    });
  };
  
  const forgotPasswordReset = ({ username }: ForgotPasswordResetParams): Promise<any> => {
    setUserPool();
    const cognitoUser = new CognitoUser({
      Username: username,
      Pool: userPool!,
    });
  
    return new Promise((success, error) => {
      cognitoUser.forgotPassword({
        // onSuccess: (data) => {
        onSuccess: () => {
          success("OTP generated successfully");
        },
        onFailure: (err) => {
          error(err.message);
        },
      });
    });
  };
  
  const getCurrentUser = (): CognitoUser => {
    setUserPool();
    const cognitoUser = userPool!.getCurrentUser();
    if (!cognitoUser) {
      throw new Error("No current user found");
    }
    return cognitoUser;
  };
  
  const logout = (): Promise<string> => {
    setUserPool();
    return new Promise((success) => {
      const cognitoUser = userPool!.getCurrentUser();
      if (cognitoUser !== null) {
        cognitoUser.signOut();
      }
      success("logged out");
    });
  };
  
  const isAuthenticated = (): Promise<any> => {
    setUserPool();
  
    return new Promise((success, reject) => {
      const cognitoUser = userPool!.getCurrentUser();
  
      if (!cognitoUser) {
        reject("Could not retrieve current user");
        return;
      }
  
      cognitoUser.getSession((err : any, session : any) => {
        if (err) {
          reject(err);
          return;
        }
  
        if (session.isValid()) {
          success(session);
        } else {
          reject("Session is not valid");
        }
      });
    });
  };
  
  const refreshToken = (): Promise<{ idToken: string; accessToken: string }> => {
    setUserPool();
    const cognitoUser = userPool!.getCurrentUser();
    return new Promise((success, reject) => {
      if (!cognitoUser) {
        reject("Could not retrieve current user");
        return;
      }
      cognitoUser.getSession((err : any, data : any) => {
        if (err) {
          reject(err);
        } else {
          const cognitoUserSession = data;
  
          const tokenDict = {
            idToken: cognitoUserSession.getIdToken().getJwtToken(),
            accessToken: cognitoUserSession.getAccessToken().getJwtToken(),
          };
          success(tokenDict);
        }
      });
    });
  };
  
  const refreshsession = (): Promise<void> => {
    setUserPool();
    const cognitoUser = new CognitoUser({
      Username: localStorage.getItem("email")!,
      Pool: userPool!,
    });
  
    const refreshtoken = new CognitoRefreshToken({
      RefreshToken: localStorage.getItem("RefreshToken")!,
    });
  
    // return new Promise((success, error) => {
    return new Promise(() => {
      cognitoUser.refreshSession(refreshtoken, (err, session) => {
        if (err) {
          localStorage.clear();
        } else {
          localStorage.setItem(
            "AccessToken",
            session.getAccessToken().getJwtToken()
          );
        }
      });
    });
  };
  
  const CognitoService = {
    login,
    getCurrentUser,
    logout,
    isAuthenticated,
    setNewPassword,
    forgotPasswordReset,
    confirmNewForgotPassword,
    refreshToken,
    refreshsession,
  };
  
  export default CognitoService;
  