import IngredientSearch from "../components/IngredientSearch";
import Navbar from "../components/Navbar";

export default function Search() {
  return (
    <>
      <Navbar />
      <main className="app-container page-section">
        <IngredientSearch />
      </main>
    </>
  );
}
