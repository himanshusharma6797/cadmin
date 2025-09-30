import axios, { AxiosResponse } from 'axios';
import {
  GET_USERPOOL,
  // GET_APP_PERMISSION,
  GET_VERIFY_lOGIN,
  GET_VERIFY_lOGOUT,
} from '@/api/endpoint/auth'

// Type for the params in the function signatures
interface Params {
  [key: string]: any;
}

export const getUserPoolData = () => {
  return axios.post(GET_USERPOOL);
};

export const getAppPermision = (params: Params): Promise<AxiosResponse> => {
  return axios({
    method: 'POST',
    url: 'GET_APP_PERMISSION',
    data: params,
    headers: {
      'Authorization': `Bearer ${localStorage.getItem('AccessToken')}`,
    },
    validateStatus: (status: number) => {
      return status >= 200 && status < 300;
    },
  }).then((response) => response);
};

// export const verfiyUser = (params: Params, token: string): Promise<AxiosResponse> => {
export const verfiyUser = (params: Params): Promise<AxiosResponse> => {
  return axios({
    method: 'POST',
    url: GET_VERIFY_lOGIN,
    data: params,
    headers: {
      'Authorization': `Bearer ${localStorage.getItem('AccessToken')}`,
    },
    validateStatus: (status: number) => {
      return status >= 200 && status < 300;
    },
  }).then((response) => response);
};

export const logoutUser = (params: Params): Promise<AxiosResponse> => {
  return axios({
    method: 'POST',
    url: GET_VERIFY_lOGOUT,
    data: params,
    headers: {
      'Authorization': `Bearer ${localStorage.getItem('AccessToken')}`,
    },
    validateStatus: (status: number) => {
      return status >= 200 && status < 300;
    },
  }).then((response) => response);
};
