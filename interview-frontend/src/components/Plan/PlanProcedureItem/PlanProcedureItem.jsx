import React, { useState, useEffect } from "react";
import ReactSelect from "react-select";
import {
  getPlanById,
  assignUserToProcedure,
  removeUserFromProcedure,
  removeAllUsersFromProcedure,
} from "../../../api/api"; // adjust path if needed

const PlanProcedureItem = ({ planId, procedure, users, onPlanUpdated }) => {
  // selectedUsers is the single source of truth shown in the select (tags)
  const [selectedUsers, setSelectedUsers] = useState([]); // array of { label, value }
  const [loading, setLoading] = useState(false); // disables select while ops
  const [syncing, setSyncing] = useState(false); // background sync flag

  // load assigned users from server and populate the select value
  const loadAssigned = async () => {
    if (!planId) return;
    try {
      setSyncing(true);
      const plan = await getPlanById(planId);
      const assignments = plan?.procedureAssignments ?? plan?.ProcedureAssignments ?? [];
      const filtered = assignments.filter((a) => Number(a.procedureId) === Number(procedure.procedureId));
      setSelectedUsers(filtered.map((a) => ({ label: a.userName ?? `User ${a.userId}`, value: a.userId })));
    } catch (err) {
      console.error("loadAssigned error:", err);
    } finally {
      setSyncing(false);
    }
  };

  useEffect(() => {
    loadAssigned();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [planId, procedure]);

  // unified handler for add/remove via ReactSelect multi
  const handleAssignChange = async (newValue /* array or null */, actionMeta) => {
    const newIds = (newValue || []).map((v) => Number(v.value));
    const currentIds = selectedUsers.map((v) => Number(v.value));

    const added = newIds.filter((id) => !currentIds.includes(id));
    const removed = currentIds.filter((id) => !newIds.includes(id));

    // optimistic UI update
    setSelectedUsers(newValue || []);

    // if nothing changed, do nothing
    if (added.length === 0 && removed.length === 0) return;

    setLoading(true);
    try {
      // process removals first
      for (const userId of removed) {
        try {
          await removeUserFromProcedure(planId, procedure.procedureId, userId);
        } catch (err) {
          console.error("removeUserFromProcedure failed for", userId, err);
        }
      }

      // process additions
      for (const userId of added) {
        const opt = (newValue || []).find((v) => Number(v.value) === Number(userId));
        const userName = opt ? opt.label : `User ${userId}`;
        try {
          await assignUserToProcedure(planId, procedure.procedureId, userId, userName);
        } catch (err) {
          console.error("assignUserToProcedure failed for", userId, err);
          // notify user and continue
          alert("Failed to assign user: " + (err.message || userId));
        }
      }

      // sync authoritative server state
      await loadAssigned();
      if (onPlanUpdated) {
        try {
          const updatedPlan = await getPlanById(planId);
          onPlanUpdated(updatedPlan);
        } catch (e) {
          /* ignore */
        }
      }
    } finally {
      setLoading(false);
    }
  };

  const handleRemoveAll = async () => {
    if (!window.confirm("Remove ALL users from this procedure?")) return;
    setLoading(true);
    try {
      await removeAllUsersFromProcedure(planId, procedure.procedureId);
      await loadAssigned();
      if (onPlanUpdated) {
        try {
          const updatedPlan = await getPlanById(planId);
          onPlanUpdated(updatedPlan);
        } catch (e) {
          /* ignore */
        }
      }
    } catch (err) {
      console.error("removeAll failed:", err);
      alert("Remove all failed: " + (err.message || ""));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="py-2 border-bottom">
      <div className="d-flex justify-content-between align-items-start">
        <div>
          <strong>{procedure.procedureTitle}</strong>
          {syncing && <small className="text-muted ms-2"> (syncing...)</small>}
        </div>

        <div>
          <button
            className="btn btn-sm btn-outline-danger"
            onClick={handleRemoveAll}
            disabled={loading || syncing}
            aria-label={`Remove all users from ${procedure.procedureTitle}`}
          >
            Remove All
          </button>
        </div>
      </div>

      <div className="mt-2">
        <ReactSelect
          placeholder="Select User to Assign"
          isMulti
          options={users}
          value={selectedUsers}
          onChange={handleAssignChange}
          isDisabled={loading || syncing}
          noOptionsMessage={() => "No users"}
        />
      </div>
    </div>
  );
};

export default PlanProcedureItem;
