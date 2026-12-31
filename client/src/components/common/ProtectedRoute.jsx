import AreaGate from "./AreaGate";
import { ROLES } from "../../shared/constants/roles";

function ProtectedRoute({ children }) {
  return <AreaGate role={ROLES.CITIZEN}>{children}</AreaGate>;
}

export default ProtectedRoute;
