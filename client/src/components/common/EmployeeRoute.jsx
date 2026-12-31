import AreaGate from "./AreaGate";
import { ROLES } from "../../shared/constants/roles";

function EmployeeRoute({ children }) {
  return <AreaGate role={ROLES.EMPLOYEE}>{children}</AreaGate>;
}

export default EmployeeRoute;
