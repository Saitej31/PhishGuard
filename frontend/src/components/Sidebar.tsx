
type SidebarProps = {
  activePage: string;
  setActivePage: (page: string) => void;
};

function Sidebar({ activePage, setActivePage }: SidebarProps) {
  const menuItems = [
    "Dashboard",
    "URL Scanner",
    "Scan History",
    "Settings",
  ];

  return (
    <aside className="w-64 min-h-screen bg-slate-900 text-white p-6">
      <h1 className="text-2xl font-bold text-cyan-400 mb-10">
        PhishGuard
      </h1>

      <nav className="flex flex-col gap-3">
        {menuItems.map((item) => (
          <button
            key={item}
            type="button"
            onClick={() => setActivePage(item)}
            className={`w-full text-left p-3 rounded-lg transition ${
              activePage === item
                ? "bg-slate-800 text-cyan-400"
                : "text-slate-300 hover:bg-slate-800"
            }`}
          >
            {item}
          </button>
        ))}
      </nav>
    </aside>
  );
}

export default Sidebar;
