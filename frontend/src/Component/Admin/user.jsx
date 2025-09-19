import { useEffect, useState } from "react";

function User() {
  const [users, setUsers] = useState([]);       // store backend users
  const [loading, setLoading] = useState(true); // loading spinner
  const [error, setError] = useState(null);     // errors if fetch fails

  useEffect(() => {
    fetch("http://localhost:8000/users") // 👈 use localhost (not 127.0.0.1)
      .then((res) => {
        if (!res.ok) {
          throw new Error(`Failed to fetch users: ${res.status}`);
        }
        return res.json();
      })
      .then((data) => {
        console.log("Fetched users:", data); // 👀 debug
        setUsers(data);
        setLoading(false);
      })
      .catch((err) => {
        console.error("Error fetching users:", err);
        setError(err.message);
        setLoading(false);
      });
  }, []);

  if (loading) {
    return <p className="p-4">Loading users...</p>;
  }

  if (error) {
    return <p className="p-4 text-red-500">Error: {error}</p>;
  }

  return (
    <div className="p-6 text-black">
      <h2 className="text-2xl font-bold mb-4">User List</h2>
      {users.length > 0 ? (
        users.map((user, index) => (
          <div
            key={user.id || index}
            className="border p-4 rounded shadow mb-3"
          >
            <p><strong>Name:</strong> {user.name}</p>
            <p><strong>Email:</strong> {user.email}</p>
            
          </div>
        ))
      ) : (
        <p>No users found.</p>
      )}
    </div>
  );
}

export default User;
