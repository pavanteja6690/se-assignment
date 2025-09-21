import React from "react";
import { useParams } from "react-router-dom";
import { addProcedureToPlan, getProcedures, postSelectedUserIds } from "../../api/api";
import { usePlanProcedures } from "./usePlanProcedures";
import { useUsers } from "./useUsers";
import { useAssignedUsersMap } from "./useAssignedUsersMap";
import Layout from '../Layout/Layout';
import ProcedureItem from "./ProcedureItem/ProcedureItem";
import PlanProcedureItem from "./PlanProcedureItem/PlanProcedureItem";

const Plan = () => {
  let { id } = useParams();
  const [planProcedures, setPlanProcedures] = usePlanProcedures(id);
  const users = useUsers();
  const [assignedUsersMap, setAssignedUsersMap] = useAssignedUsersMap(id, planProcedures);
  const [procedures, setProcedures] = React.useState([]);
  React.useEffect(() => {
    (async () => {
      const data = await getProcedures();
      setProcedures(data);
    })();
  }, []);

  const handleAddProcedureToPlan = async (procedure) => {
    const hasProcedureInPlan = planProcedures.some((p) => p.procedureId === procedure.procedureId);
    if (hasProcedureInPlan) return;
    await addProcedureToPlan(id, procedure.procedureId);
    setPlanProcedures((prevState) => [
      ...prevState,
      {
        planId: id,
        procedureId: procedure.procedureId,
        procedure: {
          procedureId: procedure.procedureId,
          procedureTitle: procedure.procedureTitle,
        },
        isNewlyAdded: true,
      },
    ]);
  };

  // Handler to persist selected users for a procedure
  const handleAssignUsers = async (procedureId, selectedUserOptions) => {
    const userIds = selectedUserOptions.map(u => u.value);
    await postSelectedUserIds(id, procedureId, userIds);
    setAssignedUsersMap(prev => ({ ...prev, [procedureId]: selectedUserOptions }));
  };

  return (
    <Layout>
      <div className="container pt-4">
        <div className="d-flex justify-content-center">
          <h2>OEC Interview Frontend</h2>
        </div>
        <div className="row mt-4">
          <div className="col">
            <div className="card shadow">
              <h5 className="card-header">Repair Plan</h5>
              <div className="card-body">
                <div className="row">
                  <div className="col">
                    <h4>Procedures</h4>
                    <div>
                      {procedures.map((p) => (
                        <ProcedureItem
                          key={p.procedureId}
                          procedure={p}
                          handleAddProcedureToPlan={handleAddProcedureToPlan}
                          planProcedures={planProcedures}
                        />
                      ))}
                    </div>
                  </div>
                  <div className="col">
                    <h4>Added to Plan</h4>
                    <div>
                      {planProcedures.map((p) => (
                        <PlanProcedureItem
                          key={p.procedure.procedureId}
                          procedure={p.procedure}
                          users={users}
                          selectedUsers={assignedUsersMap[p.procedure.procedureId] || []}
                          onAssignUsers={selected => handleAssignUsers(p.procedure.procedureId, selected)}
                        />
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default Plan;
