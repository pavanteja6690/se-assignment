// src/api/api.js
const api_url = "http://localhost:10010";

/* ===========================
   CREATE A NEW PLAN
   =========================== */
export const startPlan = async () => {
  const url = `${api_url}/Plan`;
  const response = await fetch(url, {
    method: "POST",
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
    },
    body: JSON.stringify({}),
  });

  if (!response.ok) {
    const text = await response.text().catch(() => null);
    throw new Error(`Failed to create plan: ${response.status} ${text || ""}`);
  }

  return await response.json();
};

/* ===========================
   ADD PROCEDURE TO PLAN
   =========================== */
export const addProcedureToPlan = async (planId, procedureId) => {
  const url = `${api_url}/Plan/AddProcedureToPlan`;
  const command = { planId, procedureId };

  const response = await fetch(url, {
    method: "POST",
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
    },
    body: JSON.stringify(command),
  });

  if (!response.ok) {
    const text = await response.text().catch(() => null);
    throw new Error(`Failed to add procedure to plan: ${response.status} ${text || ""}`);
  }

  return true; // caller typically re-fetches the plan
};

/* ===========================
   GET ALL PROCEDURES
   =========================== */
export const getProcedures = async () => {
  const url = `${api_url}/Procedures`;
  const response = await fetch(url, { method: "GET" });

  if (!response.ok) {
    const text = await response.text().catch(() => null);
    throw new Error(`Failed to get procedures: ${response.status} ${text || ""}`);
  }

  return await response.json();
};

/* ===========================
   GET USERS (for dropdown)
   =========================== */
export const getUsers = async () => {
  const url = `${api_url}/Users`;
  const response = await fetch(url, { method: "GET" });

  if (!response.ok) {
    const text = await response.text().catch(() => null);
    throw new Error(`Failed to get users: ${response.status} ${text || ""}`);
  }

  return await response.json();
};

/* ===========================
   GET PLAN BY ID (GET /Plan then filter client-side)
   =========================== */
export const getPlanById = async (planId) => {
  const url = `${api_url}/Plan`;
  const response = await fetch(url, { method: "GET" });

  if (!response.ok) {
    const text = await response.text().catch(() => null);
    throw new Error(`Failed to get plan: ${response.status} ${text || ""}`);
  }

  const plans = await response.json();
  const id = Number(planId);
  return (plans || []).find((p) => Number(p.planId) === id) || null;
};

/* ===========================
   GET PLAN PROCEDURES (OData endpoint)
   returns array (normalizes { value: [...] } if OData used)
   =========================== */
export const getPlanProcedures = async (planId) => {
  const url = `${api_url}/PlanProcedure?$filter=planId eq ${planId}&$expand=procedure`;
  const response = await fetch(url, { method: "GET" });

  if (!response.ok) {
    const text = await response.text().catch(() => null);
    throw new Error(`Failed to get plan procedures: ${response.status} ${text || ""}`);
  }

  const json = await response.json();
  return json?.value ?? json;
};

/* ===========================
   ASSIGN USER TO PROCEDURE
   (flat payload the backend expects)
   =========================== */
export const assignUserToProcedure = async (planId, procedureId, userId, userName) => {
  const url = `${api_url}/Plan/AssignUser`;

  const payload = {
    planId: Number(planId),
    procedureId: Number(procedureId),
    userId: Number(userId),
    userName: (userName || "").toString(),

    // PascalCase duplicates (defensive)
    PlanId: Number(planId),
    ProcedureId: Number(procedureId),
    UserId: Number(userId),
    UserName: (userName || "").toString(),
  };

  const response = await fetch(url, {
    method: "POST",
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  const text = await response.text().catch(() => null);
  if (!response.ok) {
    throw new Error(`Failed to assign user: ${response.status} ${text || ""}`);
  }
  try {
    return JSON.parse(text);
  } catch {
    return text;
  }
};

/* ===========================
   REMOVE ONE USER FROM PROCEDURE
   (flat payload)
   =========================== */
export const removeUserFromProcedure = async (planId, procedureId, userId) => {
  const url = `${api_url}/Plan/RemoveUser`;
  const payload = {
    planId: Number(planId),
    procedureId: Number(procedureId),
    userId: Number(userId),

    // PascalCase duplicates (defensive)
    PlanId: Number(planId),
    ProcedureId: Number(procedureId),
    UserId: Number(userId),
  };

  const response = await fetch(url, {
    method: "DELETE",
    headers: { Accept: "application/json", "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

  const text = await response.text().catch(() => null);
  if (!response.ok) {
    throw new Error(`Failed to remove user: ${response.status} ${text || ""}`);
  }
  try {
    return JSON.parse(text);
  } catch {
    return text;
  }
};

/* ===========================
   REMOVE ALL USERS FROM PROCEDURE
   (flat payload)
   =========================== */
export const removeAllUsersFromProcedure = async (planId, procedureId) => {
  const url = `${api_url}/Plan/RemoveAllUsers`;
  const payload = {
    planId: Number(planId),
    procedureId: Number(procedureId),

    PlanId: Number(planId),
    ProcedureId: Number(procedureId),
  };

  const response = await fetch(url, {
    method: "DELETE",
    headers: { Accept: "application/json", "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

  const text = await response.text().catch(() => null);
  if (!response.ok) {
    throw new Error(`Failed to remove all users: ${response.status} ${text || ""}`);
  }
  try {
    return JSON.parse(text);
  } catch {
    return text;
  }
};
