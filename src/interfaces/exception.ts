export interface ExceptionRecord {
  Id: string;
  Global_CA_Id: string;
  Name: string;
  CA_Type: string;
  DataSource: string;
  Audit_Status: string;
}

export interface ExceptionState {
  loading: boolean;
  records: ExceptionRecord[];
  editingId: string | null;
  filters: {
    fromDate: string | null;
    toDate: string | null;
    columnFilter: string;
    searchText: string | null;
    caTypeFilter: string | null;
    auditStatus: string[];
    ruleStatus: string[];
    nameStatus: string[];
  };
  pagination: {
    current: number;
    pageSize: number;
    total: number;
  };
  sorting: {
    field: string | null;
    order: 'asc' | 'desc' | null;
  };
  error: string | null;
}
