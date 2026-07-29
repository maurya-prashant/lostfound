import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import { getItems, reportItem } from "../services/items";
import { isAuthError } from "../services/api";

const emptyItem = {
  title: "",
  description: "",
  category: "General",
  location: "",
  date: "",
  type: "lost",
};

const tabs = ["all", "lost", "found", "matches"];

const Dashboard = () => {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [activeTab, setActiveTab] = useState("all");
  const [items, setItems] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [newItem, setNewItem] = useState(emptyItem);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [screenMessage, setScreenMessage] = useState("");
  const [screenError, setScreenError] = useState("");
  const [recentMatches, setRecentMatches] = useState([]);

  const handleSessionExpired = () => {
    logout();
    navigate("/", {
      state: {
        message: "Your session expired. Please sign in again.",
      },
    });
  };

  useEffect(() => {
    let active = true;
    const expireSession = () => {
      logout();
      navigate("/", {
        state: {
          message: "Your session expired. Please sign in again.",
        },
      });
    };

    const loadDashboardData = async () => {
      try {
        const nextItems = await getItems();

        if (active) {
          setItems(nextItems);
        }
      } catch (error) {
        if (active) {
          if (isAuthError(error)) {
            expireSession();
            return;
          }

          setScreenError(error.message);
        }
      }
    };

    loadDashboardData();

    return () => {
      active = false;
    };
  }, [logout, navigate]);

  const handleLogout = () => {
    logout();
    navigate("/", {
      state: {
        message: "You have been logged out successfully.",
      },
    });
  };

  const handleAddItem = async (event) => {
    event.preventDefault();
    setIsSubmitting(true);
    setScreenError("");
    setScreenMessage("");

    try {
      const { createdItem, matches, message } = await reportItem(newItem);

      setItems((prev) => [createdItem, ...prev]);
      setShowModal(false);
      setNewItem(emptyItem);
      setRecentMatches(matches);
      setScreenMessage(
        matches.length
          ? `${message} ${matches.length} possible match(es) were returned by the AI service and email alerts were sent when possible.`
          : message,
      );
    } catch (error) {
      if (isAuthError(error)) {
        handleSessionExpired();
        return;
      }

      setScreenError(error.message);
      setRecentMatches([]);
    } finally {
      setIsSubmitting(false);
    }
  };

  const filteredItems = useMemo(() => {
    return items.filter((item) => {
      if (activeTab === "all") return true;
      if (activeTab === "lost") return item.type === "lost";
      if (activeTab === "found") return item.type === "found";
      if (activeTab === "matches") return item.status === "matched";
      return true;
    });
  }, [activeTab, items]);

  const stats = [
    {
      label: "Total reports",
      value: items.length,
      tone: "from-slate-950 via-slate-900 to-slate-800 text-white",
      note: "Everything you've reported so far",
    },
    {
      label: "Lost items",
      value: items.filter((item) => item.type === "lost").length,
      tone: "from-rose-100 via-orange-50 to-white text-slate-900",
      note: "Items you are still trying to recover",
    },
    {
      label: "Found items",
      value: items.filter((item) => item.type === "found").length,
      tone: "from-emerald-100 via-teal-50 to-white text-slate-900",
      note: "Items you reported as discovered",
    },
    {
      label: "Recent matches",
      value: recentMatches.length,
      tone: "from-amber-100 via-yellow-50 to-white text-slate-900",
      note: "Suggestions from the AI matching service",
    },
  ];

  const getStatusColor = (status) => {
    switch (status) {
      case "active":
        return "bg-blue-100 text-blue-700";
      case "matched":
        return "bg-green-100 text-green-700";
      case "resolved":
        return "bg-gray-100 text-gray-700";
      default:
        return "bg-gray-100 text-gray-700";
    }
  };

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top_left,_rgba(251,191,36,0.16),_transparent_28%),radial-gradient(circle_at_top_right,_rgba(244,63,94,0.12),_transparent_30%),linear-gradient(180deg,_#fffdf8_0%,_#f8fafc_52%,_#eef2ff_100%)] text-slate-900">
      <div className="border-b border-slate-200/80 bg-white/75 px-4 py-4 shadow-[0_1px_0_rgba(15,23,42,0.04)] backdrop-blur sm:px-6">
        <div className="mx-auto flex max-w-6xl flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <h1
            className="cursor-pointer text-xl font-bold tracking-tight transition hover:text-slate-700"
            onClick={() => navigate("/")}
          >
            Lost<span className="text-rose-500">&</span>Found
          </h1>

          <div className="flex flex-wrap items-center gap-3 sm:gap-4">
            <span className="text-sm text-slate-600 sm:text-base">
              Welcome, <span className="font-semibold text-slate-900">{user?.username || user?.email}</span>
            </span>
            <button
              onClick={handleLogout}
              className="rounded-full border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-600 transition hover:border-slate-400 hover:text-slate-900"
            >
              Logout
            </button>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-6xl p-4 sm:p-6 lg:px-8">
        <div className="relative overflow-hidden rounded-[28px] border border-white/70 bg-white/80 p-6 shadow-[0_24px_80px_rgba(15,23,42,0.10)] backdrop-blur sm:p-8">
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_left,_rgba(244,63,94,0.10),_transparent_28%),radial-gradient(circle_at_bottom_right,_rgba(251,191,36,0.14),_transparent_30%)]" />

          <div className="relative mb-8 flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
            <div className="max-w-2xl">
              <span className="inline-flex items-center rounded-full border border-rose-200 bg-rose-50 px-3 py-1 text-xs font-semibold uppercase tracking-[0.24em] text-rose-500">
                Control Center
              </span>
              <h2 className="mt-4 text-3xl font-black tracking-tight text-slate-950 sm:text-4xl">
                Dashboard
              </h2>
              <p className="mt-3 max-w-xl text-sm leading-7 text-slate-600 sm:text-base">
                Track lost items, found items, and smart match suggestions in one place with a
                clearer recovery workflow.
              </p>
            </div>

            <button
              onClick={() => setShowModal(true)}
              className="inline-flex w-full items-center justify-center rounded-full bg-slate-950 px-5 py-3 text-sm font-semibold text-white shadow-[0_16px_30px_rgba(15,23,42,0.18)] transition hover:-translate-y-0.5 hover:bg-slate-800 sm:w-auto"
            >
              + Report Item
            </button>
          </div>

          <div className="relative grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {stats.map((stat) => (
              <div
                key={stat.label}
                className={`rounded-[24px] border border-white/70 bg-gradient-to-br p-5 shadow-[0_12px_32px_rgba(15,23,42,0.08)] ${stat.tone}`}
              >
                <p className="text-xs font-semibold uppercase tracking-[0.22em] opacity-70">
                  {stat.label}
                </p>
                <p className="mt-4 text-4xl font-black tracking-tight">{stat.value}</p>
                <p className="mt-2 text-sm leading-6 opacity-80">{stat.note}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-8 mb-4 flex w-full gap-1.5 overflow-x-auto rounded-full border border-slate-200/80 bg-white/85 p-1.5 shadow-[0_10px_25px_rgba(15,23,42,0.05)] sm:w-fit">
          {tabs.map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`whitespace-nowrap rounded-full px-4 py-2.5 text-sm font-semibold transition ${
                activeTab === tab
                  ? "bg-slate-950 text-white shadow-[0_10px_20px_rgba(15,23,42,0.16)]"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              {tab.charAt(0).toUpperCase() + tab.slice(1)}
            </button>
          ))}
        </div>

        {screenMessage && (
          <div className="mb-4 rounded-2xl border border-emerald-200 bg-emerald-50/90 px-4 py-3 text-sm text-emerald-700 shadow-[0_10px_30px_rgba(16,185,129,0.10)]">
            {screenMessage}
          </div>
        )}

        {screenError && (
          <div className="mb-4 rounded-2xl border border-rose-200 bg-rose-50/90 px-4 py-3 text-sm text-rose-700 shadow-[0_10px_30px_rgba(244,63,94,0.10)]">
            {screenError}
          </div>
        )}

        {recentMatches.length > 0 && (
          <div className="mb-6 rounded-[24px] border border-amber-200/80 bg-[linear-gradient(135deg,_rgba(255,251,235,0.96),_rgba(255,255,255,0.92))] p-5 shadow-[0_18px_50px_rgba(251,191,36,0.12)]">
            <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h3 className="text-base font-semibold text-slate-900">AI match suggestions</h3>
                <p className="text-sm text-slate-600">
                  These are the closest opposite-type items returned by the Flask matching service.
                </p>
              </div>
            </div>

            <div className="mt-4 space-y-3">
              {recentMatches.map((match, index) => (
                <div
                  key={`${match.itemId || match.title}-${index}`}
                  className="rounded-[20px] border border-white/80 bg-white/90 p-4 shadow-[0_12px_30px_rgba(15,23,42,0.06)]"
                >
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h4 className="font-semibold text-slate-900">{match.title}</h4>
                        <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs text-slate-600">
                          {match.category}
                        </span>
                        <span
                          className={`rounded-full px-2.5 py-1 text-xs font-medium uppercase ${
                            match.type === "found"
                              ? "bg-green-100 text-green-700"
                              : "bg-red-100 text-red-700"
                          }`}
                        >
                          {match.type}
                        </span>
                      </div>
                      <p className="mt-2 text-sm text-slate-600">{match.description}</p>
                      <p className="mt-2 text-xs text-slate-500">Location: {match.location}</p>
                    </div>
                    <div className="rounded-full bg-amber-100 px-3 py-1 text-sm font-semibold text-amber-700">
                      {(match.score * 100).toFixed(0)}% match
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="space-y-4">
          {filteredItems.length === 0 ? (
            <div className="rounded-[28px] border border-dashed border-slate-300 bg-white/85 px-6 py-14 text-center shadow-[0_18px_50px_rgba(15,23,42,0.05)]">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[linear-gradient(135deg,_#fff1f2,_#fef3c7)] text-2xl shadow-[0_10px_25px_rgba(244,63,94,0.12)]">
                +
              </div>
              <p className="mt-5 text-2xl font-bold text-slate-900">No items found</p>
              <p className="mx-auto mt-2 max-w-md text-sm leading-7 text-slate-600">
                Once you report a lost or found item through the backend, it will appear here.
              </p>
              <button
                onClick={() => setShowModal(true)}
                className="mt-6 rounded-full bg-slate-950 px-5 py-3 text-sm font-semibold text-white transition hover:bg-slate-800"
              >
                Report your first item
              </button>
            </div>
          ) : (
            filteredItems.map((item) => (
              <div
                key={item.id}
                className="rounded-[24px] border border-white/80 bg-white/90 p-5 shadow-[0_14px_40px_rgba(15,23,42,0.06)] transition hover:-translate-y-0.5 hover:shadow-[0_18px_44px_rgba(15,23,42,0.10)]"
              >
                <div className="mb-2 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                  <div className="flex flex-wrap items-center gap-3">
                    <span
                      className={`rounded-full px-2.5 py-1 text-xs font-medium uppercase ${
                        item.type === "lost"
                          ? "bg-red-100 text-red-700"
                          : "bg-green-100 text-green-700"
                      }`}
                    >
                      {item.type}
                    </span>
                    <h3 className="text-lg font-semibold text-slate-900">{item.title}</h3>
                    <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs text-slate-600">
                      {item.category}
                    </span>
                  </div>
                  <span
                    className={`rounded-full px-2.5 py-1 text-xs font-medium ${getStatusColor(item.status)}`}
                  >
                    {item.status}
                  </span>
                </div>

                <p className="mb-3 text-slate-600">{item.description}</p>

                <div className="flex flex-col gap-1 text-sm text-slate-500 sm:flex-row sm:flex-wrap sm:gap-4">
                  <span>Location: {item.location}</span>
                  <span>Date: {item.date}</span>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {showModal && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/45 p-4 backdrop-blur-sm">
          <div className="mx-auto my-6 w-full max-w-lg rounded-[28px] border border-white/70 bg-[linear-gradient(180deg,_rgba(255,255,255,0.96),_rgba(248,250,252,0.94))] p-5 shadow-[0_30px_90px_rgba(15,23,42,0.22)] sm:my-10 sm:p-6">
            <div className="mb-5">
              <span className="inline-flex rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-xs font-semibold uppercase tracking-[0.22em] text-amber-600">
                New report
              </span>
              <h3 className="mt-3 text-2xl font-bold tracking-tight text-slate-950">
                Report New Item
              </h3>
              <p className="mt-2 text-sm leading-6 text-slate-600">
                Add a clear description so the matching service can compare it against the opposite
                item type.
              </p>
            </div>

            <form onSubmit={handleAddItem} className="space-y-4">
              <div className="flex gap-2 rounded-full bg-slate-100 p-1.5">
                <button
                  type="button"
                  onClick={() => setNewItem({ ...newItem, type: "lost" })}
                  className={`flex-1 rounded-full py-2.5 text-sm font-semibold transition ${
                    newItem.type === "lost"
                      ? "bg-rose-500 text-white shadow-[0_10px_20px_rgba(244,63,94,0.20)]"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  Lost
                </button>
                <button
                  type="button"
                  onClick={() => setNewItem({ ...newItem, type: "found" })}
                  className={`flex-1 rounded-full py-2.5 text-sm font-semibold transition ${
                    newItem.type === "found"
                      ? "bg-emerald-500 text-white shadow-[0_10px_20px_rgba(16,185,129,0.18)]"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  Found
                </button>
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">Title</label>
                <input
                  type="text"
                  required
                  value={newItem.title}
                  onChange={(e) => setNewItem({ ...newItem, title: e.target.value })}
                  className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-slate-900 outline-none transition focus:border-transparent focus:ring-2 focus:ring-slate-900"
                  placeholder="e.g., Black Leather Wallet"
                />
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">Description</label>
                <textarea
                  required
                  value={newItem.description}
                  onChange={(e) => setNewItem({ ...newItem, description: e.target.value })}
                  className="w-full resize-none rounded-2xl border border-slate-200 bg-white px-4 py-3 text-slate-900 outline-none transition focus:border-transparent focus:ring-2 focus:ring-slate-900"
                  rows="3"
                  placeholder="Describe the item..."
                />
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">Category</label>
                <select
                  value={newItem.category}
                  onChange={(e) => setNewItem({ ...newItem, category: e.target.value })}
                  className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-slate-900 outline-none transition focus:border-transparent focus:ring-2 focus:ring-slate-900"
                >
                  {["General", "Bag", "Electronics", "Accessory", "Document", "Clothing"].map(
                    (category) => (
                      <option key={category} value={category}>
                        {category}
                      </option>
                    ),
                  )}
                </select>
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">Location</label>
                <input
                  type="text"
                  required
                  value={newItem.location}
                  onChange={(e) => setNewItem({ ...newItem, location: e.target.value })}
                  className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-slate-900 outline-none transition focus:border-transparent focus:ring-2 focus:ring-slate-900"
                  placeholder="e.g., Library Block B"
                />
              </div>

              <div className="flex flex-col gap-3 pt-2 sm:flex-row">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="flex-1 rounded-full border border-slate-300 py-3 font-medium text-slate-700 transition hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="flex-1 rounded-full bg-slate-950 py-3 font-semibold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {isSubmitting ? "Submitting..." : "Submit"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;
