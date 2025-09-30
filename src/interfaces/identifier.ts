export interface IdentifierState {
  validData: any[];
  invalidData: any[];
  filename: string | null;
  success: boolean;
  loading: boolean;
  viewRecord: any | null;
  uploadForValue: string | null;
  error: string | null;
}