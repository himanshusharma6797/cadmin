export interface UserManagedData {
  pullBack: number;
  singleSource: number;
  incompleteData: number;
  invalidated: number;
  mismatched: number;
  currentlyMismatched: number;
  singleSourceMinorCurrency: number;
}

export interface AutoApprovedData {
  allMatching: number;
  minorCurrencyCorrection: number;
}

export interface DashboardData {
  userManaged: UserManagedData;
  autoApproved: AutoApprovedData;
  caType: CATypeData;
}

// Direct API response interfaces
export interface CATypeData {
  name: string;
  Value: number;
  label: number;
}

export interface SuccessData {
  name: string;
  Value: number;
}