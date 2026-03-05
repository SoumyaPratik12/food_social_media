import MenuBuilder from "../components/MenuBuilder";
import Navbar from "../components/Navbar";

export default function MenuBuilderPage() {
  return (
    <>
      <Navbar />
      <main className="app-container page-section">
        <MenuBuilder />
      </main>
    </>
  );
}
