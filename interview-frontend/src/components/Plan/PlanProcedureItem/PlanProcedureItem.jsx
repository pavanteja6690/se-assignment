import React from "react";
import ReactSelect from "react-select";

const PlanProcedureItem = ({ procedure, users, selectedUsers, onAssignUsers }) => {
    return (
        <div className="py-2">
            <div>
                {procedure.procedureTitle}
            </div>
            <ReactSelect
                className="mt-2"
                placeholder="Select User to Assign"
                isMulti={true}
                options={users}
                value={selectedUsers}
                onChange={onAssignUsers}
            />
        </div>
    );
};

export default PlanProcedureItem;
