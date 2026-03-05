import { Link } from "react-router-dom";

function NavIcon({ id }) {
  const className = "h-4 w-4";

  if (id === "home") {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className={className}>
        <path d="M3 11.5L12 4l9 7.5" />
        <path d="M6.5 10.5V20h11V10.5" />
      </svg>
    );
  }

  if (id === "explore") {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className={className}>
        <circle cx="12" cy="12" r="8" />
        <path d="M15.5 8.5l-2.5 5-5 2.5 2.5-5 5-2.5z" />
      </svg>
    );
  }

  if (id === "saved") {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className={className}>
        <path d="M7 4h10a1 1 0 011 1v15l-6-3-6 3V5a1 1 0 011-1z" />
      </svg>
    );
  }

  if (id === "profile") {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className={className}>
        <circle cx="12" cy="8" r="3.25" />
        <path d="M5 19a7 7 0 0114 0" />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className={className}>
      <circle cx="12" cy="12" r="8" />
    </svg>
  );
}

export default function SidebarNav({ items }) {
  return (
    <aside className="group/sidebar fixed bottom-0 left-0 top-[69px] z-20 hidden border-r border-slate-200 bg-white/95 backdrop-blur lg:flex lg:w-[74px] lg:flex-col lg:hover:w-[230px]">
      <div className="flex h-full flex-col px-2 py-4">
        <nav className="my-auto w-full space-y-1">
          {items.map((item) => (
            <Link
              key={item.id}
              to={item.to}
              aria-label={item.label}
              title={item.label}
              className={`flex w-full items-center justify-center rounded-xl px-3 py-2.5 text-sm font-medium transition group-hover/sidebar:justify-start ${
                item.active ? "bg-[#fff1ed] text-[#d66244]" : "text-slate-600 hover:bg-slate-50"
              }`}
            >
              <span className="flex items-center">
                <span className="inline-flex w-5 items-center justify-center">
                  <NavIcon id={item.id} />
                </span>
                <span className="ml-3 max-w-0 overflow-hidden whitespace-nowrap opacity-0 transition-all duration-200 group-hover/sidebar:max-w-[150px] group-hover/sidebar:opacity-100">
                  {item.label}
                </span>
              </span>
            </Link>
          ))}
        </nav>
      </div>
    </aside>
  );
}
