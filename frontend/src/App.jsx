import { BrowserRouter, Routes, Route } from "react-router-dom";
import Topics from "./pages/Topic";
import TopicView from "./pages/TopicView";
import Annotate from "./pages/Annotate";
import Ask from "./pages/Ask";  // 👈 ADD THIS LINE

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Topics />} />
        <Route path="/topic/:id" element={<TopicView />} />
        <Route path="/annotate/:id" element={<Annotate />} />
        <Route path="/ask/:id" element={<Ask />} />
      </Routes>
    </BrowserRouter>
  );
}
