import { useState, useEffect } from "react";
import { getUsers } from "../../api/api";

export function useUsers() {
  const [users, setUsers] = useState([]);
  useEffect(() => {
    (async () => {
      const data = await getUsers();
      const userOptions = data.map(u => ({ label: u.name, value: u.userId }));
      setUsers(userOptions);
    })();
  }, []);
  return users;
}
