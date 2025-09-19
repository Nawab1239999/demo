import { useEffect, useState } from "react";

function Material() {
  const [materials, setMaterials] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetch("http://localhost:8000/materials")
      .then(res => res.json())
      .then(data => {
        console.log("Fetched materials:", data);
        setMaterials(data);
        setLoading(false);
      })
      .catch(err => {
        console.error("Error fetching materials:", err);
        setError(err.message);
        setLoading(false);
      });
  }, []);

  if (loading) return <p>Loading materials...</p>;
  if (error) return <p className="text-red-500">Error: {error}</p>;

  return (
    <div className="p-6 text-black">
      <h2 className="text-2xl font-bold mb-4">Material List</h2>

      {materials.length > 0 ? (
        materials.map((mat, index) => (
          <div key={mat._id || index} className="border p-4 rounded shadow mb-3">
            {/* 👇 Change these keys according to your JSON */}
            <p><strong>Name:</strong> {mat.name || mat.title}</p>
            <p><strong>Type/Category:</strong> {mat.type || mat.category}</p>
            
          </div>
        ))
      ) : (
        <p>No materials found.</p>
      )}
    </div>
  );
}

export default Material;
