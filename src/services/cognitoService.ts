import {
  AuthenticationDetails,
  CognitoUserPool,
  CognitoUser,
} from 'amazon-cognito-identity-js';

class CognitoServiceClass {
  private userPool: CognitoUserPool | null = null;

  private setUserPool() {
    if (!this.userPool) {
      const userPoolId = localStorage.getItem('userPoolId');
      const clientId = localStorage.getItem('clientId');
      
      if (!userPoolId || !clientId) {
        throw new Error('Missing Cognito configuration');
      }

      this.userPool = new CognitoUserPool({
        UserPoolId: userPoolId,
        ClientId: clientId,
      });
    }
  }

  async login({ email, password }: { email: string; password: string }) {
    this.setUserPool();
    
    const cognitoUser = new CognitoUser({
      Username: email,
      Pool: this.userPool!,
    });

    const authenticationDetails = new AuthenticationDetails({
      Username: email,
      Password: password,
    });

    return new Promise((resolve, reject) => {
      cognitoUser.authenticateUser(authenticationDetails, {
        onSuccess: (result) => resolve(result),
        onFailure: (err) => reject(err),
      });
    });
  }

  async logout() {
    this.setUserPool();
    const cognitoUser = this.userPool?.getCurrentUser();
    
    if (cognitoUser) {
      cognitoUser.signOut();
    }
    
    return Promise.resolve('Logged out successfully');
  }

  async isAuthenticated() {
    this.setUserPool();
    
    return new Promise((resolve, reject) => {
      const cognitoUser = this.userPool?.getCurrentUser();

      if (!cognitoUser) {
        reject('Could not retrieve current user');
        return;
      }

      cognitoUser.getSession((err: any, session: any) => {
        if (err) {
          reject(err);
          return;
        }

        if (session.isValid()) {
          resolve(session);
        } else {
          reject('Session is not valid');
        }
      });
    });
  }

  async changePassword({ 
    oldPassword, 
    newPassword 
  }: { 
    oldPassword: string; 
    newPassword: string; 
  }) {
    this.setUserPool();
    const cognitoUser = this.userPool?.getCurrentUser();

    if (!cognitoUser) {
      throw new Error('No current user found');
    }

    return new Promise((resolve, reject) => {
      cognitoUser.getSession((err: any) => {
        if (err) {
          reject(err.message);
          return;
        }

        cognitoUser.changePassword(oldPassword, newPassword, (err: any, result: any) => {
          if (err) {
            reject(err.message);
            return;
          }
          resolve(result);
        });
      });
    });
  }
}

export const CognitoService = new CognitoServiceClass();
