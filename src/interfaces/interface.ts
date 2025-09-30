export interface BaseRecord {
  Id: string;
  Global_CA_Id: string;
  Name: string;
  CA_Type: string;
  DataSource?: string;
  Audit_Status?: string;
}

export interface ValidationData {
  validData: any[];
  invalidData: any[];
  filename?: string | null;
  validFilename?: string | null;
  invalidFilename?: string | null;
}

export interface PaginationState {
  current: number;
  pageSize: number;
  total: number;
}

export interface SortingState {
  field: string | null;
  order: 'asc' | 'desc' | null;
}


export interface DataType {
  [key: string]: string;
}

export interface NavigationItem {
  icon: React.ReactNode;
  key: string;
  label: string;
  children?: NavigationItem[];
  // Add optional property to define related routes
  relatedroutes?: string[];
}