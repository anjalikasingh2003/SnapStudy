import { useEffect, useState } from "react";
import axios from "axios";
import { useParams, Link } from "react-router-dom";

const API = "http://localhost:8000";

export default function TopicView() {
  const { id } = useParams();
  const [screenshots, setScreenshots] = useState([]);

  async function loadData() {
    const res = await axios.get(`${API}/topics/${id}/screenshots`);
    setScreenshots(res.data);
  }

  useEffect(() => {
    loadData();
  }, []);

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <div className="flex justify-between items-center mb-4">
        <h1 className="text-3xl font-bold">Screenshots</h1>

        {/* 🔮 NEW Ask My Notes AI Button */}
        <Link
          to={`/ask/${id}`}
          className="px-4 py-2 bg-purple-600 text-white rounded shadow hover:bg-purple-700 transition"
        >
          Ask Notes 🤖
        </Link>
      </div>

      <div className="grid grid-cols-2 gap-4">
        {screenshots.map((s) => (
          <div key={s.id} className="border p-2 rounded shadow-sm">
            <img
              src={API + "/" + s.image_url.replace("./", "")}
              className="w-full rounded"
            />
            <p className="text-sm mt-1 text-gray-500">
              {s.ocr_text.slice(0, 100)}...
            </p>

            <Link
              to={`/annotate/${s.id}`}
              className="block mt-2 text-blue-600 underline"
            >
              Annotate
            </Link>
          </div>
        ))}
      </div>
    </div>
  );
}
