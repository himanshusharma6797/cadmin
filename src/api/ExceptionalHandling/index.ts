import axios, { AxiosResponse } from 'axios';
import {
  GET_SEARCH_OPTIONS,
  GET_MASTER_CA,
  GET_CA_MAP,
  GET_CA_DETAILS,
  APPROVE_MASTER_CA,
  REFRESH_DATA,
  GET_MASTER_CA_BULK_APPROVE,
  POST_BULK_APPROVE_MASTER_CA
} from '@/api/endpoint/auth';

const authHeader = () => ({
  authorization: `Bearer ${localStorage.getItem('AccessToken')}`,
});

type Params = Record<string, any>;

export const getSearchOptions = (): Promise<AxiosResponse> => {
  return axios.post(GET_SEARCH_OPTIONS, {}, { headers: authHeader(), validateStatus: () => true });
};

export const getMasterCAData = (params: Params): Promise<AxiosResponse> => {
  return axios.post(GET_MASTER_CA, params, { headers: authHeader(), validateStatus: () => true });
};

export const postBulkApprove = (params: Params): Promise<AxiosResponse> => {
  return axios.post(POST_BULK_APPROVE_MASTER_CA, params, { headers: authHeader(), validateStatus: () => true });
};

export const getMasterCABulkApproveData = (params: Params): Promise<AxiosResponse> => {
  return axios.post(GET_MASTER_CA_BULK_APPROVE, params, { headers: authHeader(), validateStatus: () => true });
};

export const getCAMapDetail = (): Promise<AxiosResponse> => {
  return axios.post(GET_CA_MAP, {}, { headers: authHeader(), validateStatus: () => true });
};

export const getCADetails = (params: Params): Promise<AxiosResponse> => {
  return axios.post(GET_CA_DETAILS, params, { headers: authHeader(), validateStatus: () => true });
};

export const getApproveRejectMasterCA = (params: Params): Promise<AxiosResponse> => {
  return axios.post(APPROVE_MASTER_CA, params, { headers: authHeader(), validateStatus: () => true });
};

export const getRefreshData = (): Promise<AxiosResponse> => {
  return axios.post(REFRESH_DATA, {}, { headers: authHeader(), validateStatus: () => true });
};
