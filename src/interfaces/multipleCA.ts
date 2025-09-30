// Import or define BaseRecord type
import { BaseRecord } from "./interface";

export interface MultipleCAState {
  loading: boolean;
  caMapDetails: BaseRecord[];
  editingId: string | null;
  selectedCAType: string | null;
  selectedName: string | null;
  error: string | null;
}