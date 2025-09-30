// Libraries
import { BrowserRouter as Router, Route, Routes } from "react-router-dom";
import "@/assets/css/styles.scss";
import "@/assets/css/table.scss";
import "@/assets/css/dashboard.scss";
import "@/assets/css/components/layoutComponent.scss";
import "@/assets/css/components/loginComponent.scss";
import { MyProvider } from "@/components/contexts";
import LoginSignup from "@/pages/Login/LoginSignup";
import Dashboard from "@/pages/Dashboard/Dashboard";
import ExceptionalHandling from "@/pages/CorporateAction/ExceptionalHandling";
import GoldenCopy from "@/pages/CorporateAction/GoldenCopy";
import IdentifierManagement from "./pages/IdentifierManagement/IdentifierManagement";
import MergersAndAcquisitions from "./pages/MergersAndAcquisitions/MergersAndAcquisitions";
import BulkCA from "./pages/ManualCA/BulkCA";
import SingleCA from "./pages/ManualCA/SingleCA";
import Reports from "./pages/Reports/Reports";
import Logs from "./pages/Logs/Logs";
import Profile from "./pages/Profile/Profile";
import SingleCACreation from "./pages/ManualCA/SingleCACreation";
import IdentifierManagementUpload from "./pages/IdentifierManagement/IdentifierManagementUpload";
import SingleCASubmission from "./pages/ManualCA/SingleCASubmission";
import AuditTrail from "./pages/AuditTrail/AuditTrail";
import VendorData from "./pages/VendorData/VendorData";
import IdentifierManagementDetails from "./pages/IdentifierManagement/IdentifierManagementDetails";
import MultipleCA from "./pages/MultipleCA/MultipleCA";
import BulkCAUpload from "./pages/ManualCA/BulkCAUpload";
import BulkApproval from "./pages/BulkApproval/BulkApproval";

const App: React.FC = () => {
  return (
    <MyProvider>
      <Router>
        <Routes>
          <Route path="/" element={<LoginSignup />} />
          <Route path="/login" element={<LoginSignup />} />
          <Route path="/logout" element={<LoginSignup />} />

          {/* <Route path="/ical/setting" element={<Settings />} /> */}
          <Route path="/dashboard" element={<Dashboard />} />
          <Route
            path="/corporate-actions/exceptional-handling"
            element={<ExceptionalHandling />}
          />
          <Route
            path="/corporate-actions/golden-copy"
            element={<GoldenCopy />}
          />
          <Route
            path="/identifier-management"
            element={<IdentifierManagement />}
          />
          <Route
            path="/identifier-management/details"
            element={<IdentifierManagementDetails />}
          />
          <Route
            path="/identifier-management/upload"
            element={<IdentifierManagementUpload />}
          />
          <Route path="/vendor-data" element={<VendorData />} />
          <Route path="/manual-ca/single-ca" element={<SingleCA />} />
          <Route
            path="/manual-ca/single-ca-create"
            element={<SingleCACreation />}
          />
          <Route
            path="/manual-ca/single-ca-create-form"
            element={<SingleCASubmission />}
          />
          <Route path="/manual-ca/bulk-ca" element={<BulkCA />} />
          <Route path="/manual-ca/bulk-ca-upload" element={<BulkCAUpload />} />
          <Route path="/multiple-ca" element={<MultipleCA />} />
          <Route path="/bulk-approval" element={<BulkApproval />} />
          <Route
            path="/mergers-and-acquisitions"
            element={<MergersAndAcquisitions />}
          />
          <Route path="/reports" element={<Reports />} />
          <Route path="/logs" element={<Logs />} />
          <Route path="/audit-trail" element={<AuditTrail />} />
          <Route path="/profile" element={<Profile />} />
        </Routes>
      </Router>
    </MyProvider>
  );
};

export default App;
