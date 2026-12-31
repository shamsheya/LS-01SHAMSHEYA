import AreaGate from "./AreaGate";
import { ROLES } from "../../shared/constants/roles";

function AdminRoute({ children }) {
  return <AreaGate role={ROLES.ADMIN}>{children}</AreaGate>;
}

export default AdminRoute;
