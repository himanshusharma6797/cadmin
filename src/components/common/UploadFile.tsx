// UploadField.tsx

import React from 'react';
import { Form, Upload, Button, message } from 'antd';
import { UploadOutlined, CloseCircleFilled } from '@ant-design/icons';
import type { UploadFile } from 'antd/es/upload/interface';

type UploadFieldProps = {
  name: string;
  label: string;
  fileList: UploadFile[];
  setFileList: React.Dispatch<React.SetStateAction<UploadFile[]>>;
  form: any;
};

const UploadField: React.FC<UploadFieldProps> = ({ name, label, fileList, setFileList, form }) => {
  const [messageApi, contextHolder] = message.useMessage();

  const beforeUpload = (file: UploadFile) => {
    const isCSV = file.name.endsWith('.csv');
    if (!isCSV) {
      messageApi.error('Please upload a .csv file!');
      return Upload.LIST_IGNORE;
    }

    setFileList([file]);
    form.setFieldsValue({ [name]: file });
    return false;
  };

  const handleRemove = () => {
    setFileList([]);
    form.setFieldsValue({ [name]: undefined });
  };

  return (
    <>
      {contextHolder}
      <Form.Item
        className="item"
        name={name}
        label={label}
        rules={[
          {
            required: true,
            message: 'Required!',
          },
        ]}
      >
        <div className="upload_container W100">
          {fileList.length > 0 ? (
            <div className="textButtonContainer">
              <span className="text">{fileList[0].name}</span>
              <CloseCircleFilled className="closeIcon ML5" onClick={handleRemove} />
            </div>
          ) : (
            <span className="noFileText">No file selected</span>
          )}

          <Upload
            beforeUpload={beforeUpload}
            showUploadList={false}
            fileList={fileList}
          >
            <Button className="uploadText" icon={<UploadOutlined />} type="text">
              Upload
            </Button>
          </Upload>
        </div>
      </Form.Item>
    </>
  );
};

export default UploadField;
