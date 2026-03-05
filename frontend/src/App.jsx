import { Navigate, Route, Routes } from "react-router-dom";
import CookingModePage from "./pages/CookingModePage";
import Home from "./pages/Home";
import MenuBuilderPage from "./pages/MenuBuilderPage";
import RecipeDetail from "./pages/RecipeDetail";
import RouteScrollReset from "./components/RouteScrollReset";
import ScrollControls from "./components/ScrollControls";
import ScrollProgressBar from "./components/ScrollProgressBar";

export default function App() {
  return (
    <>
      <ScrollProgressBar />
      <RouteScrollReset />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/ingredients" element={<Navigate to="/" replace />} />
        <Route path="/search" element={<Navigate to="/" replace />} />
        <Route path="/menu-builder" element={<MenuBuilderPage />} />
        <Route path="/recipes/:id" element={<RecipeDetail />} />
        <Route path="/recipes/:id/cooking-mode" element={<CookingModePage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      <ScrollControls />
    </>
  );
}
