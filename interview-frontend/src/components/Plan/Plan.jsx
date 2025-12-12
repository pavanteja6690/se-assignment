import React, { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import {
  addProcedureToPlan,
  getPlanById,
  getProcedures,
  getUsers,
  getPlanProcedures, // fallback
} from "../../api/api";
import Layout from '../Layout/Layout';
import ProcedureItem from "./ProcedureItem/ProcedureItem";
import PlanProcedureItem from "./PlanProcedureItem/PlanProcedureItem";

const Plan = () => {
  let { id } = useParams();
  const [procedures, setProcedures] = useState([]);
  const [planProcedures, setPlanProcedures] = useState([]);
  const [users, setUsers] = useState([]);
  const [plan, setPlan] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      setLoading(true);
      try {
        const proms = [
          getProcedures().catch((e) => {
            console.error("getProcedures failed:", e);
            return [];
          }),
          getUsers().catch((e) => {
            console.error("getUsers failed:", e);
            return [];
          }),
        ];

        // attempt to fetch full plan first (preferred)
        let planObj = null;
        try {
          if (typeof getPlanById === "function") {
            planObj = await getPlanById(id);
          } else {
            console.warn("getPlanById not available, will try fallback getPlanProcedures");
          }
        } catch (err) {
          console.warn("getPlanById failed, will try fallback getPlanProcedures:", err);
        }

        // if planObj is still null, fall back to older endpoint to get planProcedures
        if (!planObj) {
          try {
            const rawPlanProcedures = await getPlanProcedures(id);
            // rawPlanProcedures might be array or { value: [...] }
            const normalized = Array.isArray(rawPlanProcedures)
              ? rawPlanProcedures
              : (rawPlanProcedures?.value ?? []);
            planObj = { planId: Number(id), planProcedures: normalized };
          } catch (err) {
            console.warn("Fallback getPlanProcedures failed:", err);
            planObj = { planId: Number(id), planProcedures: [] };
          }
        }

        const [proceduresResp, usersResp] = await Promise.all(proms);

        const userOptions = (usersResp || []).map((u) => ({ label: u.name, value: u.userId }));

        const normalizedPlanProcedures = planObj?.planProcedures ?? planObj?.PlanProcedures ?? [];

        setProcedures(proceduresResp || []);
        setUsers(userOptions);
        setPlanProcedures(normalizedPlanProcedures || []);
        setPlan(planObj || null);
      } catch (err) {
        console.error("Unexpected error loading plan page:", err);
      } finally {
        setLoading(false);
      }
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const handleAddProcedureToPlan = async (procedure) => {
    console.log("Attempting to add procedure:", procedure.procedureId, "to plan:", id);

    const current = Array.isArray(planProcedures) ? planProcedures : (planProcedures?.value ?? []);
    const hasProcedureInPlan = current.some((p) => Number(p.procedureId) === Number(procedure.procedureId));
    if (hasProcedureInPlan) {
      console.log("Procedure already exists in plan, skipping:", procedure.procedureId);
      return;
    }

    try {
      await addProcedureToPlan(id, procedure.procedureId);

      // re-fetch: prefer getPlanById, fall back to getPlanProcedures
      let refreshedPlan = null;
      try {
        if (typeof getPlanById === "function") {
          refreshedPlan = await getPlanById(id);
          const refreshedPP = refreshedPlan?.planProcedures ?? refreshedPlan?.PlanProcedures ?? [];
          setPlanProcedures(refreshedPP);
          setPlan(refreshedPlan);
        } else {
          throw new Error("getPlanById not available");
        }
      } catch (err) {
        console.warn("Refetch via getPlanById failed, trying getPlanProcedures:", err);
        const refreshed = await getPlanProcedures(id);
        const normalized = Array.isArray(refreshed) ? refreshed : (refreshed?.value ?? []);
        setPlanProcedures(normalized);
      }
    } catch (err) {
      console.error("Error adding procedure to plan:", err);
    }
  };

  if (loading) {
    return (
      <Layout>
        <div className="container pt-4">
          <h2>Loading plan...</h2>
        </div>
      </Layout>
    );
  }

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
                      {procedures.length === 0 ? (
                        <div className="text-muted">No procedures available</div>
                      ) : (
                        procedures.map((p) => (
                          <ProcedureItem
                            key={p.procedureId}
                            procedure={p}
                            handleAddProcedureToPlan={handleAddProcedureToPlan}
                            planProcedures={planProcedures}
                          />
                        ))
                      )}
                    </div>
                  </div>
                  <div className="col">
                    <h4>Added to Plan</h4>
                    <div>
                      {Array.isArray(planProcedures) && planProcedures.length === 0 && (
                        <div className="text-muted">No procedures added yet.</div>
                      )}

                      {(planProcedures || []).map((pp) => (
                        <PlanProcedureItem
                          key={pp.procedure?.procedureId ?? `${pp.procedureId}`}
                          planId={id}
                          procedure={pp.procedure ?? { procedureId: pp.procedureId, procedureTitle: pp.procedureTitle }}
                          users={users}
                          onPlanUpdated={(updatedPlan) => {
                            const updatedPP = updatedPlan?.planProcedures ?? updatedPlan?.PlanProcedures ?? [];
                            setPlanProcedures(updatedPP);
                            setPlan(updatedPlan);
                          }}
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
