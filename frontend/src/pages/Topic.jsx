import { useEffect, useState } from "react";
import axios from "axios";
import { Link } from "react-router-dom";

const API = "http://localhost:8000";

export default function Topics() {
  const [topics, setTopics] = useState([]);
  const [name, setName] = useState("");

  async function loadTopics() {
    console.log("Loading topics...");
     try {
        const res = await axios.get(`${API}/topics/`);
        setTopics(res.data);
        setError(null);
      } catch (err) {
        console.error("Failed to load topics:", err);
        setError(err.message);
      }
  }

  async function createTopic() {
    await axios.post(`${API}/topics/`, {
      name: name,
      description: ""
    });
    setName("");
    loadTopics();
  }

  useEffect(() => {
    loadTopics();
  }, []);

  return (
    <div className="p-6 max-w-3xl mx-auto">
      <h1 className="text-3xl font-bold mb-4">Your Topics</h1>

      <div className="flex gap-2 mb-4">
        <input
          className="border p-2 flex-1"
          placeholder="New Topic Name"
          value={name}
          onChange={e => setName(e.target.value)}
        />
        <button
          className="bg-blue-600 text-white px-4 py-2"
          onClick={createTopic}
        >
          Add
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4">
        {topics.map(t => (
          <Link
            key={t.id}
            to={`/topic/${t.id}`}
            className="p-4 border rounded hover:bg-gray-50"
          >
            <h2 className="text-xl font-semibold">{t.name}</h2>
            <p className="text-gray-500">{t.description}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}
