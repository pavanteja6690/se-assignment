import { useState, useEffect } from "react";
import { getPlanProcedures } from "../../api/api";

export function usePlanProcedures(planId) {
  const [planProcedures, setPlanProcedures] = useState([]);
  useEffect(() => {
    (async () => {
      const data = await getPlanProcedures(planId);
      setPlanProcedures(data);
    })();
  }, [planId]);
  return [planProcedures, setPlanProcedures];
}
