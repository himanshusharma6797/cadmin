import { BaseRecord } from "./interface";

export interface SingleManualCAState {
  success: boolean;
  loading: boolean;
  mapDetails: BaseRecord[];
  formFields: string[] | null;
  optionalFields: string[];
  viewRecordId: string | null;
  selectedRecord: any | null;
  selectedType: string | null;
  error: string | null;
}