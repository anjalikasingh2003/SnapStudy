import { useEffect, useState } from "react";
import axios from "axios";
import { useParams, Link, useNavigate } from "react-router-dom";

const API = "http://localhost:8000";

export default function TopicView() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [screenshots, setScreenshots] = useState([]);

  async function loadData() {
    try {
      const res = await axios.get(`${API}/topics/${id}/screenshots`);
      setScreenshots(res.data);
    } catch (err) {
      console.error("Failed to load screenshots", err);
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  return (
    <div className="min-h-screen bg-slate-50 p-6 md:p-12 font-sans">
      <div className="max-w-6xl mx-auto">
        {/* HEADER */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-10">
          <div className="flex items-center gap-4">
            <button 
              onClick={() => navigate('/')}
              className="p-2 hover:bg-white rounded-full transition-colors text-gray-600 shadow-sm border border-transparent hover:border-gray-200"
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m15 18-6-6 6-6"/></svg>
            </button>
            <div>
              <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight">
                Topic <span className="text-indigo-600">Gallery</span>
              </h1>
              <p className="text-gray-500 text-sm">{screenshots.length} screenshots captured</p>
            </div>
          </div>

          <Link
            to={`/ask/${id}`}
            className="flex items-center justify-center gap-2 px-6 py-3 bg-indigo-600 text-white rounded-2xl font-bold shadow-lg shadow-indigo-200 hover:bg-indigo-700 hover:-translate-y-0.5 transition-all active:scale-95"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m12 8-9.04 9.06a2.82 2.82 0 1 0 3.98 3.98L16 12"/><circle cx="17" cy="7" r="5"/></svg>
            Ask My Notes AI
          </Link>
        </div>

        {/* GRID */}
        {screenshots.length === 0 ? (
          <div className="bg-white rounded-3xl p-20 text-center border border-dashed border-gray-300">
            <div className="bg-indigo-50 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-indigo-600"><rect width="18" height="18" x="3" y="3" rx="2" ry="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21"/></svg>
            </div>
            <h3 className="text-lg font-semibold text-gray-800">No screenshots yet</h3>
            <p className="text-gray-500">Use the browser extension to capture notes for this topic.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {screenshots.map((s) => (
              <div key={s.id} className="group bg-white rounded-2xl overflow-hidden border border-gray-100 shadow-sm hover:shadow-xl transition-all duration-300">
                <div className="relative aspect-video overflow-hidden bg-gray-100">
                  <img
                    src={API + "/" + s.image_url.replace("./", "")}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    alt="Study Note"
                  />
                  <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                    <Link
                      to={`/annotate/${s.id}`}
                      className="px-4 py-2 bg-white text-gray-900 rounded-xl font-bold text-sm shadow-lg transform translate-y-4 group-hover:translate-y-0 transition-transform"
                    >
                      View & Annotate
                    </Link>
                  </div>
                </div>
                <div className="p-4">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="w-2 h-2 bg-indigo-500 rounded-full"></span>
                    <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">OCR Content</span>
                  </div>
                  <p className="text-sm text-gray-600 line-clamp-3 italic leading-relaxed">
                    "{s.ocr_text || "No text detected in this image."}"
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}