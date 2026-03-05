import { Link, NavLink } from "react-router-dom";
import tastetribeWordmark from "../assets/tastetribe-wordmark.svg";

export default function Navbar() {
  const navLinkClass = ({ isActive }) =>
    isActive
      ? "rounded-md border border-slate-300 bg-slate-100 px-3 py-1.5 text-sm font-medium text-slate-900"
      : "rounded-md border border-transparent px-3 py-1.5 text-sm font-medium text-slate-600";

  return (
    <header className="border-b border-slate-200 bg-white">
      <div className="app-container flex flex-col gap-4 py-4 sm:flex-row sm:items-center sm:justify-between">
        <Link to="/" className="inline-flex items-center">
          <img
            src={tastetribeWordmark}
            alt="TasteTribe"
            className="h-10 w-auto object-contain"
          />
        </Link>

        <nav className="flex flex-wrap items-center gap-2">
          <NavLink to="/" className={navLinkClass} end>
            Home
          </NavLink>
          <NavLink to="/menu-builder" className={navLinkClass}>
            Menu Builder
          </NavLink>
        </nav>
      </div>
    </header>
  );
}
