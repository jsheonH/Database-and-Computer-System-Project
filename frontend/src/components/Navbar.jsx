import { Link, useLocation } from "react-router-dom";
import { signOut } from "firebase/auth";
import { auth } from "../lib/firebase";
import { useAuth } from "../context/AuthContext";

const NAV_ITEMS = [
  { label: "Home", to: "/home" },
  { label: "Listings", to: "/listings" },
  { label: "Invest", to: "/invest" },
  { label: "Compare", to: "/compare" },
  { label: "Crime Analytics", to: "/crime-analytics" },
  { label: "Directory", to: "/directory" },
];

function Navbar() {
  const { pathname } = useLocation();
  const { user } = useAuth();

  return (
    <nav className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="text-base font-semibold text-slate-900">
          NYC Airbnb Insights
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {NAV_ITEMS.map((item) => {
            const isActive =
              pathname === item.to || pathname.startsWith(`${item.to}/`);
            return (
              <Link
                key={item.to}
                to={item.to}
                className={`rounded-lg px-3 py-1.5 text-sm font-medium transition ${
                  isActive
                    ? "bg-indigo-300 text-white shadow-sm"
                    : "bg-indigo-50 text-indigo-700 hover:bg-indigo-100"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </div>

        <div className="flex items-center gap-3">
          {user?.email && (
            <span className="hidden text-xs font-medium text-slate-600 sm:inline">
              {user.email}
            </span>
          )}
          <button
            type="button"
            onClick={() => signOut(auth)}
            className="rounded-lg bg-slate-900 px-3 py-1.5 text-sm font-semibold text-white shadow-sm transition hover:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
          >
            Sign out
          </button>
        </div>
      </div>
    </nav>
  );
}

export default Navbar;
