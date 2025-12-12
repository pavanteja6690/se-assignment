// src/components/Plan/ProcedureItem/ProcedureItem.jsx
import React from "react";

const ProcedureItem = ({ procedure, handleAddProcedureToPlan, planProcedures }) => {
  // unique id per procedure to avoid duplicate id collisions
  const checkboxId = `procedureCheckbox_${procedure.procedureId}`;

  const isChecked =
    Array.isArray(planProcedures) &&
    planProcedures.some((p) => Number(p.procedureId) === Number(procedure.procedureId));

  const onChange = async (e) => {
    console.log("Procedure checkbox toggled:", procedure.procedureId, "checked?", e.target.checked);
    try {
      await handleAddProcedureToPlan(procedure);
      console.log("handleAddProcedureToPlan finished for", procedure.procedureId);
    } catch (err) {
      console.error("Error in handleAddProcedureToPlan:", err);
    }
  };

  return (
    <div className="py-2">
      <div className="form-check">
        <input
          id={checkboxId}
          className="form-check-input"
          type="checkbox"
          value=""
          checked={!!isChecked}
          onChange={onChange}
        />
        <label className="form-check-label" htmlFor={checkboxId}>
          {procedure.procedureTitle}
        </label>
      </div>
    </div>
  );
};

export default ProcedureItem;
