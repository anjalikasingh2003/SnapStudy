import { useEffect, useRef, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import * as fabric from "fabric";

const API = "http://localhost:8000";

function parseAnnotationJson(maybe) {
  if (!maybe) return null;
  try {
    if (typeof maybe === "string") {
      try {
        const firstPass = JSON.parse(maybe);
        return typeof firstPass === "string" ? JSON.parse(firstPass) : firstPass;
      } catch {
        return JSON.parse(maybe);
      }
    }
    return maybe;
  } catch (e) {
    return null;
  }
}

export default function Annotate() {
  const { id } = useParams();
  const navigate = useNavigate();
  const canvasRef = useRef(null);
  const fabricRef = useRef(null);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTool, setActiveTool] = useState("pen");

  useEffect(() => {
    axios.get(`${API}/annotations/${id}`)
      .then((r) => setData(r.data))
      .catch((e) => console.error("Failed to load:", e));
  }, [id]);

  useEffect(() => {
    if (!data || !canvasRef.current) return;

    let isMounted = true;

    async function init() {
      if (fabricRef.current) {
        await fabricRef.current.dispose();
      }

      const normalized = data.image_url.split("/").pop();
      const imgUrl = `${API}/uploads/${normalized}`;

      try {
        const fimg = await fabric.FabricImage.fromURL(imgUrl, {
          crossOrigin: "anonymous"
        });

        if (!isMounted) return;

        const maxWidth = window.innerWidth * 0.8;
        const scale = fimg.width > maxWidth ? maxWidth / fimg.width : 1;
        const logicalWidth = fimg.width * scale;
        const logicalHeight = fimg.height * scale;

        const canvas = new fabric.Canvas(canvasRef.current, {
          width: logicalWidth,
          height: logicalHeight,
          enableRetinaScaling: true, 
        });
        fabricRef.current = canvas;

        fimg.set({
          scaleX: scale,
          scaleY: scale,
          selectable: false,
          evented: false,
        });
        canvas.add(fimg);
        canvas.sendObjectToBack(fimg);

        const parsed = parseAnnotationJson(data.annotation_json);
        if (parsed) {
          await canvas.loadFromJSON(parsed);
          canvas.sendObjectToBack(fimg);
        }

        canvas.isDrawingMode = true;
        canvas.freeDrawingBrush = new fabric.PencilBrush(canvas);
        canvas.freeDrawingBrush.color = "#4f46e5";
        canvas.freeDrawingBrush.width = 3;

        canvas.renderAll();
        setLoading(false);
      } catch (err) {
        console.error("Canvas Init Error:", err);
        setLoading(false);
      }
    }

    init();

    return () => {
      isMounted = false;
      if (fabricRef.current) {
        fabricRef.current.dispose();
      }
    };
  }, [data]);

  const setTool = (tool) => {
    const canvas = fabricRef.current;
    if (!canvas) return;
    setActiveTool(tool);
    canvas.isDrawingMode = false;

    switch (tool) {
      case "pen":
        canvas.isDrawingMode = true;
        canvas.freeDrawingBrush = new fabric.PencilBrush(canvas);
        canvas.freeDrawingBrush.color = "#4f46e5";
        canvas.freeDrawingBrush.width = 3;
        break;
      case "highlight":
        canvas.isDrawingMode = true;
        canvas.freeDrawingBrush = new fabric.PencilBrush(canvas);
        canvas.freeDrawingBrush.color = "rgba(250, 204, 21, 0.4)";
        canvas.freeDrawingBrush.width = 25;
        break;
      case "text":
        const text = new fabric.Textbox("Type here", {
          left: 100,
          top: 100,
          fontSize: 24,
          fill: "#4f46e5",
          fontFamily: "Inter"
        });
        canvas.add(text);
        canvas.setActiveObject(text);
        break;
      case "delete":
        const activeObjects = canvas.getActiveObjects();
        canvas.remove(...activeObjects);
        canvas.discardActiveObject();
        break;
      case "undo":
        const objects = canvas.getObjects();
        if (objects.length > 1) {
          canvas.remove(objects[objects.length - 1]);
        }
        break;
      default:
        break;
    }
    canvas.renderAll();
  };

  const saveAnnotation = async () => {
    const canvas = fabricRef.current;
    if (!canvas) return;
    try {
      const json = canvas.toJSON();
      await axios.post(`${API}/annotations/${id}`, { annotation_json: json });
      alert("Annotations saved! ✨");
    } catch (e) {
      console.error("Save failed:", e);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 font-sans flex flex-col">
      {/* HEADER */}
      <div className="flex items-center justify-between p-4 bg-white border-b shadow-sm sticky top-0 z-20">
        <div className="flex items-center gap-4">
          <button 
            onClick={() => navigate(-1)}
            className="p-2 hover:bg-gray-100 rounded-full transition-colors text-gray-600"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m15 18-6-6 6-6"/></svg>
          </button>
          <h1 className="text-lg font-bold text-gray-800">Annotate Note</h1>
        </div>
        <button 
          onClick={saveAnnotation}
          className="px-6 py-2 bg-indigo-600 text-white rounded-xl font-bold shadow-md hover:bg-indigo-700 transition-all active:scale-95 flex items-center gap-2"
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/><polyline points="17 21 17 13 7 13 7 21"/><polyline points="7 3 7 8 15 8"/></svg>
          Save Changes
        </button>
      </div>

      <div className="flex-1 flex flex-col items-center p-6 overflow-auto">
        {/* TOOLBAR */}
        <div className="flex gap-2 mb-6 bg-white p-2 rounded-2xl shadow-lg border border-gray-100 sticky top-4 z-10">
          {[
            { id: 'pen', icon: 'M12 19l7-7 3 3-7 7-3-3z M18 13l-1.5-1.5 M2 22l5-1 12-12-4-4-12 12-1 5z', label: 'Pen' },
            { id: 'highlight', icon: 'M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z', label: 'Highlight' },
            { id: 'text', icon: 'M4 7V4h16v3M9 20h6M12 4v16', label: 'Text' },
            { id: 'delete', icon: 'M3 6h18M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2', label: 'Delete' },
            { id: 'undo', icon: 'M3 7v6h6M21 17a9 9 0 0 0-9-9 9 9 0 0 0-6 2.3L3 13', label: 'Undo' }
          ].map(tool => (
            <button
              key={tool.id}
              onClick={() => setTool(tool.id)}
              className={`p-3 rounded-xl transition-all flex flex-col items-center gap-1 ${
                activeTool === tool.id ? 'bg-indigo-50 text-indigo-600' : 'text-gray-500 hover:bg-gray-50'
              }`}
              title={tool.label}
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                {tool.id === 'pen' ? <path d="M12 19l7-7 3 3-7 7-3-3z M18 13l-1.5-1.5 M2 22l5-1 12-12-4-4-12 12-1 5z"/> : 
                 tool.id === 'highlight' ? <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/> :
                 tool.id === 'text' ? <path d="M4 7V4h16v3M9 20h6M12 4v16"/> :
                 tool.id === 'delete' ? <path d="M3 6h18M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/> :
                 <path d="M3 7v6h6M21 17a9 9 0 0 0-9-9 9 9 0 0 0-6 2.3L3 13"/>}
              </svg>
              <span className="text-[10px] font-bold uppercase tracking-tighter">{tool.label}</span>
            </button>
          ))}
        </div>

        {loading && (
          <div className="flex flex-col items-center gap-3 mt-20">
            <div className="w-10 h-10 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
            <p className="text-indigo-600 font-medium">Loading workspace...</p>
          </div>
        )}

        <div className={`bg-white rounded-2xl shadow-2xl border border-gray-200 overflow-hidden transition-opacity duration-500 ${loading ? 'opacity-0' : 'opacity-100'}`}>
          <canvas ref={canvasRef} />
        </div>
      </div>
    </div>
  );
}