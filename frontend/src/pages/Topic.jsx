import { useEffect, useState } from "react";
import axios from "axios";
import { Link } from "react-router-dom";

const API = "http://localhost:8000";

export default function Topics() {
  const [topics, setTopics] = useState([]);
  const [name, setName] = useState("");
  const [error, setError] = useState(null);

  async function loadTopics() {
    try {
      const res = await axios.get(`${API}/topics/`);
      setTopics(res.data);
      setError(null);
    } catch (err) {
      console.error("Failed to load topics:", err);
      setError("Failed to load topics. Please try again.");
    }
  }

  async function createTopic() {
    if (!name.trim()) return;
    try {
      await axios.post(`${API}/topics/`, {
        name: name,
        description: "Collection of study materials"
      });
      setName("");
      loadTopics();
    } catch (err) {
      setError("Failed to create topic.");
    }
  }

  useEffect(() => {
    loadTopics();
  }, []);

  return (
    <div className="min-h-screen bg-slate-50 p-6 md:p-12 font-sans">
      <div className="max-w-4xl mx-auto">
        {/* HEADER */}
        <div className="mb-10">
          <h1 className="text-4xl font-extrabold text-gray-900 tracking-tight mb-2">
            Study <span className="text-indigo-600">Topics</span>
          </h1>
          <p className="text-gray-500">Organize your learning materials and screenshots.</p>
        </div>

        {/* CREATE TOPIC INPUT */}
        <div className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100 flex gap-3 mb-10 transition-all focus-within:shadow-md">
          <div className="flex-1 flex items-center gap-3 px-2">
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-gray-400"><path d="M4 20h16a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.93a2 2 0 0 1-1.66-.9l-.82-1.2A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13c0 1.1.9 2 2 2Z"/></svg>
            <input
              className="w-full bg-transparent border-none outline-none text-gray-700 placeholder:text-gray-400"
              placeholder="Enter a new topic name (e.g. Biology 101)"
              value={name}
              onChange={e => setName(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && createTopic()}
            />
          </div>
          <button
            className="bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-2.5 rounded-xl font-semibold transition-all shadow-lg shadow-indigo-100 active:scale-95"
            onClick={createTopic}
          >
            Create
          </button>
        </div>

        {error && (
          <div className="mb-6 p-4 bg-red-50 text-red-600 rounded-xl text-sm border border-red-100">
            {error}
          </div>
        )}

        {/* TOPICS GRID */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {topics.length === 0 ? (
            <div className="col-span-full py-20 text-center">
              <div className="bg-gray-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-gray-400"><path d="M4 20h16a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.93a2 2 0 0 1-1.66-.9l-.82-1.2A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13c0 1.1.9 2 2 2Z"/></svg>
              </div>
              <p className="text-gray-500">No topics yet. Create your first one above!</p>
            </div>
          ) : (
            topics.map(t => (
              <Link
                key={t.id}
                to={`/topic/${t.id}`}
                className="group bg-white p-6 rounded-2xl border border-gray-100 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300"
              >
                <div className="flex justify-between items-start mb-4">
                  <div className="p-3 bg-indigo-50 rounded-xl group-hover:bg-indigo-600 transition-colors">
                    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-indigo-600 group-hover:text-white transition-colors"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/></svg>
                  </div>
                  <span className="text-xs font-medium text-indigo-600 bg-indigo-50 px-2 py-1 rounded-md">
                    Open Topic
                  </span>
                </div>
                <h2 className="text-xl font-bold text-gray-800 mb-1 group-hover:text-indigo-600 transition-colors">{t.name}</h2>
                <p className="text-gray-500 text-sm line-clamp-2">{t.description || "No description provided."}</p>
              </Link>
            ))
          )}
        </div>
      </div>
    </div>
  );
}