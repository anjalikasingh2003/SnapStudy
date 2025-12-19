import { useEffect, useRef, useState } from "react";
import { useParams } from "react-router-dom";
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
  const canvasRef = useRef(null);
  const fabricRef = useRef(null);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    axios.get(`${API}/annotations/${id}`)
      .then((r) => setData(r.data))
      .catch((e) => console.error("Failed to load:", e));
  }, [id]);

  useEffect(() => {
    if (!data || !canvasRef.current) return;

    let isMounted = true;

    async function init() {
      // 1. Cleanup existing instance
      if (fabricRef.current) {
        await fabricRef.current.dispose();
      }

      const normalized = data.image_url.split("/").pop();
      const imgUrl = `${API}/uploads/${normalized}`;

      try {
        // 2. Load background image using Fabric 6 Promise API
        const fimg = await fabric.FabricImage.fromURL(imgUrl, {
          crossOrigin: "anonymous"
        });

        if (!isMounted) return;

        // 3. Calculate scaling
        const maxWidth = 1000;
        const scale = fimg.width > maxWidth ? maxWidth / fimg.width : 1;
        const logicalWidth = fimg.width * scale;
        const logicalHeight = fimg.height * scale;

        // 4. Initialize Canvas
        const canvas = new fabric.Canvas(canvasRef.current, {
          width: logicalWidth,
          height: logicalHeight,
          enableRetinaScaling: true, 
        });
        fabricRef.current = canvas;

        // 5. Configure Background Image
        fimg.set({
          scaleX: scale,
          scaleY: scale,
          selectable: false,
          evented: false,
        });
        canvas.add(fimg);
        canvas.sendObjectToBack(fimg);

        // 6. Restore Annotations
        const parsed = parseAnnotationJson(data.annotation_json);
        if (parsed) {
          // In Fabric 6, loadFromJSON returns a promise
          await canvas.loadFromJSON(parsed);
          // Re-ensure the background image stays at the bottom
          canvas.sendObjectToBack(fimg);
        }

        // 7. Default Tool: Pen
        canvas.isDrawingMode = true;
        canvas.freeDrawingBrush = new fabric.PencilBrush(canvas);
        canvas.freeDrawingBrush.color = "red";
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

    // Reset modes
    canvas.isDrawingMode = false;

    switch (tool) {
      case "pen":
        canvas.isDrawingMode = true;
        canvas.freeDrawingBrush = new fabric.PencilBrush(canvas);
        canvas.freeDrawingBrush.color = "red";
        canvas.freeDrawingBrush.width = 3;
        break;
      case "highlight":
        canvas.isDrawingMode = true;
        canvas.freeDrawingBrush = new fabric.PencilBrush(canvas);
        canvas.freeDrawingBrush.color = "rgba(255, 255, 0, 0.4)";
        canvas.freeDrawingBrush.width = 20;
        break;
      case "text":
        const text = new fabric.Textbox("Type here", {
          left: 100,
          top: 100,
          fontSize: 20,
          fill: "red",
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
        // Don't remove the background image (index 0)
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
      alert("Saved successfully!");
    } catch (e) {
      console.error("Save failed:", e);
      alert("Save failed");
    }
  };

  return (
    <div className="p-4 flex flex-col items-center">
      <div className="flex gap-3 mb-4 sticky top-0 bg-white p-2 shadow-sm z-10">
        <button onClick={() => setTool("pen")} className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 transition">Pen</button>
        <button onClick={() => setTool("highlight")} className="px-4 py-2 bg-yellow-400 rounded hover:bg-yellow-500 transition">Highlight</button>
        <button onClick={() => setTool("text")} className="px-4 py-2 bg-green-500 text-white rounded hover:bg-green-600 transition">Text</button>
        <button onClick={() => setTool("delete")} className="px-4 py-2 bg-red-500 text-white rounded hover:bg-red-600 transition">Delete</button>
        <button onClick={() => setTool("undo")} className="px-4 py-2 bg-gray-500 text-white rounded hover:bg-gray-600 transition">Undo</button>
        <button onClick={saveAnnotation} className="px-4 py-2 bg-purple-600 text-white rounded hover:bg-purple-700 transition">Save</button>
      </div>

      {loading && <div className="animate-pulse text-blue-600 font-medium">Initializing Workspace...</div>}

      <div className="border-4 border-gray-200 rounded-lg overflow-hidden shadow-xl bg-gray-50">
        <canvas ref={canvasRef} />
      </div>
    </div>
  );
}