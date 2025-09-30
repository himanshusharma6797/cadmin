import axios, { AxiosResponse } from "axios";

interface ApiParams {
  [key: string]: any;
}

export const postMethodApi = (Url: string, params: ApiParams): Promise<AxiosResponse> => {
  return axios({
    method: "POST",
    url: Url,
    headers: {
      Authorization: `Bearer ${localStorage.getItem("AccessToken")}`,
    },
    data: params,
    validateStatus: (status) => {
      return status >= 200 && status < 300; // Return boolean
    },
  }).then((response) => {
    return response;
  });
};

export const postFileUploadApi = (
  url: string,
  file: File,
  extraHeaders?: { [key: string]: string }
): Promise<AxiosResponse> => {
  // Validate inputs
  if (!file) {
    throw new Error('File is required for upload');
  }

  if (!url) {
    throw new Error('URL is required for upload');
  }

  const formData = new FormData();
  
  // Try different field names for the file based on backend expectation
  formData.append('upload_file', file); // Backend expects 'upload_file'
  
  // Add any additional form data if needed
  if (extraHeaders) {
    Object.keys(extraHeaders).forEach(key => {
      if (key.startsWith('form-')) {
        // Add form data fields (remove 'form-' prefix)
        const fieldName = key.replace('form-', '');
        const value = extraHeaders[key];
        
        // Handle file fields specially
        if ((value as any) instanceof File) {
          formData.append(fieldName, value);
        } else {
          formData.append(fieldName, value);
        }
      }
    });
  }

  // Debug: Log FormData contents
  console.log('FormData entries:');
  for (let [key, value] of formData.entries()) {
    console.log(key, value);
  }

  // Use the exact same pattern as your working postMethodApi
  return axios({
    method: "POST",
    url: url,
    headers: {
      // Don't set Authorization if no token needed
      // Authorization: `Bearer ${localStorage.getItem("AccessToken")}`,
    },
    data: formData,
    validateStatus: (status) => {
      return status >= 200 && status < 300;
    },
  }).then((response) => {
    return response;
  });
};

// Alternative minimal version that exactly matches your working API pattern
export const postFileUploadApiMinimal = (
  url: string,
  file: File
): Promise<AxiosResponse> => {
  if (!file) {
    throw new Error('File is required for upload');
  }

  if (!url) {
    throw new Error('URL is required for upload');
  }

  const formData = new FormData();
  formData.append('file', file);

  // Exact same pattern as your working postMethodApi
  return axios({
    method: "POST",
    url: url,
    headers: {
      Authorization: `Bearer ${localStorage.getItem("AccessToken")}`,
    },
    data: formData,
    validateStatus: (status) => {
      return status >= 200 && status < 300;
    },
  }).then((response) => {
    return response;
  });
};

export const putMethodApi = (Url: string, params: ApiParams): Promise<AxiosResponse> => {
  return axios({
    method: "PUT",
    url: Url,
    headers: {
      Authorization: `Bearer ${localStorage.getItem("AccessToken")}`,
    },
    data: params,
    validateStatus: (status) => {
      return status >= 200 && status < 300; // Return boolean
    },
  }).then((response) => {
    return response;
  });
};

export const patchMethodApi = (Url: string, params: ApiParams): Promise<AxiosResponse> => {
  return axios({
    method: "PATCH",
    url: Url,
    headers: {
      Authorization: `Bearer ${localStorage.getItem("AccessToken")}`,
    },
    data: params,
    validateStatus: (status) => {
      return status >= 200 && status < 300; // Return boolean
    },
  }).then((response) => {
    return response;
  });
};

export const downloadPostMethodApi = (Url: string, params: ApiParams): Promise<AxiosResponse> => {
  return axios({
    method: "POST",
    responseType: "blob",
    url: Url,
    data: params,
    headers: {
      Authorization: `Bearer ${localStorage.getItem("AccessToken")}`,
      // 'Content-Type': 'application/json',
      // 'Accept': '.xlsx, .xls, .csv',
    },
    validateStatus: (status) => {
      return status >= 200 && status < 300; // Return boolean
    },
  }).then((response) => {
    return response;
  });
};

export const downloadGetMethodApi = (Url: string): Promise<AxiosResponse> => {
  return axios({
    method: "GET",
    responseType: "blob",
    url: Url,
    headers: {
      Authorization: `Bearer ${localStorage.getItem("AccessToken")}`,
      // 'Content-Type': '',
      Accept: "application/*",
    },
    validateStatus: (status) => {
      return status >= 200 && status < 300; // Return boolean
    },
  }).then((response) => {
    return response;
  });
};

export const getMethodApi = (Url: string, params: ApiParams): Promise<AxiosResponse> => {
  return axios({
    method: "GET",
    url: Url,
    headers: {
      Authorization: `Bearer ${localStorage.getItem("AccessToken")}`,
    },
    data: params,
    validateStatus: (status) => {
      return status >= 200 && status < 300;
    },
  }).then((response) => {
    return response;
  });
};

export const deleteMethodApi = (Url: string, params: ApiParams): Promise<AxiosResponse> => {
  return axios({
    method: "DELETE",
    url: Url,
    headers: {
      Authorization: `Bearer ${localStorage.getItem("AccessToken")}`,
    },
    data: params,
    validateStatus: (status) => {
      return status >= 200 && status < 300; // Return boolean
    },
  }).then((response) => {
    return response;
  });
};