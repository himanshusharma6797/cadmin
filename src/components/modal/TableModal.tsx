import React, { useEffect, useState } from "react";
import { Modal, Table, Typography } from "antd";
import { DataType } from "@/interfaces/interface";
import { createStyles } from "antd-style";
import type { FullToken } from "antd-style";

interface ExtendedToken extends FullToken {
  antCls: string;
}

const useStyle = createStyles((utils) => {
  const { css, token } = utils as unknown as { css: any; token: ExtendedToken };
  const { antCls } = token;
  return {
    customTable: css`
      ${antCls}-table {
        ${antCls}-table-container {
          ${antCls}-table-body,
          ${antCls}-table-content {
            scrollbar-width: thin;
            scrollbar-color: #eaeaea transparent;
            scrollbar-gutter: stable;
          }
        }
      }
      .clickable-row {
        cursor: pointer;
        transition: background-color 0.2s ease;
        &:hover {
          background-color: #f5f5f5;
        }
      }
    `,
  };
});

interface TableModalProps {
  tableData: any;
  heading: any;
  graph?: React.ReactNode;
  children?: React.ReactNode;
  defaultopen?: React.ReactNode;
}

const TableModal: React.FC<TableModalProps> = ({
  children,
  graph,
  tableData,
  heading,
  defaultopen,
}) => {
  const [open, setOpen] = React.useState<boolean>(false);
  const [columns, setColumns] = useState([]);
  const [isDataSource, setIsDataSource] = useState<DataType[]>([]);
  const { styles } = useStyle();

  const showLoading = () => {
    setOpen(true);
  };

  useEffect(() => {
    if (!tableData || tableData.length === 0) {
      return;
    }

    if(defaultopen){
      setOpen(true)
    }

    console.log(tableData);

    setIsDataSource(tableData);
    // Create filters list excluding 'key' now instead of 'id'
    const filtersList = Object.keys(tableData[0])?.filter(
      (key) => key !== "key"
    );
    createTableData(filtersList);
  }, [tableData]);
  

  const createTableData = (tableValues: any) => {
    const keys = Object.values(tableValues);
    setColumns(createColumns(keys));
    return tableValues.map((dataObj: any, index: any) => {
      const obj: any = { key: index };
      keys.forEach((key: any) => {
        obj[key] = dataObj[key];
      });
      return obj;
    });
  };

  const createColumns = (columnValues: any) => {
    return columnValues.map((columnValue: any) => {
      const COLUMN_STYLE = { width: "200%" };
      return {
        title: (
          <Typography.Text
            ellipsis={true}
            style={COLUMN_STYLE}
            key={columnValue}
          >
            {columnValue.replaceAll("_", " ").toUpperCase()}
          </Typography.Text>
        ),
        dataIndex: columnValue,
        key: columnValue,
        ellipsis: true,
        width: "auto",
        sorter: false,
        filters: false,
        fixed:
          columnValue === "actions"
            ? "right"
            : columnValue === "index_ticker" || columnValue === "index_name"
            ? "left"
            : false,
        onFilter: (value: any, record: any) => {
          return record[columnValue] === value;
        },
        render: (value: any) => {
          return <div>{value}</div>;
        },
      };
    });
  };

  return (
    <>
      <span onClick={showLoading}>{children}</span>
      <Modal
        title={<p className="PB10">{heading}</p>}
        footer={false}
        // loading={loading}
        open={open}
        onCancel={() => setOpen(false)}
        width="80%"
      >
        <div className="DF AIC JCC">
        <div className="W80">{graph}</div>
        </div>
        <Table<DataType>
          className={styles.customTable}
          columns={columns}
          dataSource={isDataSource}
          scroll={{ x: "max-content", y: 55 * 5 }}
          pagination={false}
        />
      </Modal>
    </>
  );
};

export default TableModal;
