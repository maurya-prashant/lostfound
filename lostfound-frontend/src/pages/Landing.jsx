import { useEffect, useState } from "react";
import { AnimatePresence, motion as Motion } from "framer-motion";
import { useLocation, useNavigate } from "react-router-dom";
import FormField from "../components/FormField";
import { useAuth } from "../hooks/useAuth";

const steps = [
  {
    step: "01",
    title: "Report Your Item",
    desc: "Describe what you lost or found with as much detail as possible. Our AI understands context.",
  },
  {
    step: "02",
    title: "AI Matching",
    desc: "Our system searches through thousands of items using semantic understanding to find the best matches.",
  },
  {
    step: "03",
    title: "Get Reunited",
    desc: "Review matches, connect with the other party, and reunite your belongings safely.",
  },
];

const highlights = [
  { label: "Campus-safe workflows", tone: "from-red-100 to-orange-100" },
  { label: "Instant similarity matching", tone: "from-amber-100 to-yellow-100" },
  { label: "Simple recovery tracking", tone: "from-stone-100 to-zinc-100" },
];

const overlayAnimation = {
  initial: { opacity: 0 },
  animate: { opacity: 1 },
  exit: { opacity: 0 },
};

const cardAnimation = {
  initial: { opacity: 0, y: 28, scale: 0.96 },
  animate: { opacity: 1, y: 0, scale: 1 },
  exit: { opacity: 0, y: 20, scale: 0.96 },
  transition: { duration: 0.22, ease: "easeOut" },
};

const Landing = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { login, register, isAuthenticated } = useAuth();
  const [activeModal, setActiveModal] = useState(null);
  const [loginForm, setLoginForm] = useState({
    email: "",
    password: "",
  });
  const [registerForm, setRegisterForm] = useState({
    username: "",
    email: "",
    password: "",
    confirmPassword: "",
  });
  const [loginError, setLoginError] = useState("");
  const [registerError, setRegisterError] = useState("");
  const [loginLoading, setLoginLoading] = useState(false);
  const [registerLoading, setRegisterLoading] = useState(false);
  const [registerNotice, setRegisterNotice] = useState("");
  const [logoutNotice, setLogoutNotice] = useState(location.state?.message || "");

  useEffect(() => {
    if (!activeModal) {
      return undefined;
    }

    const handleEscape = (event) => {
      if (event.key === "Escape") {
        setActiveModal(null);
      }
    };

    window.addEventListener("keydown", handleEscape);
    return () => window.removeEventListener("keydown", handleEscape);
  }, [activeModal]);

  useEffect(() => {
    if (isAuthenticated) {
      navigate("/dashboard");
    }
  }, [isAuthenticated, navigate]);

  useEffect(() => {
    if (!location.state?.message) {
      return;
    }

    setLogoutNotice(location.state.message);
    navigate(location.pathname, { replace: true, state: {} });
  }, [location.pathname, location.state, navigate]);

  const openLoginModal = () => {
    setLoginError("");
    setRegisterNotice("");
    setLogoutNotice("");
    setActiveModal("login");
  };

  const openRegisterModal = () => {
    setRegisterError("");
    setRegisterNotice("");
    setLogoutNotice("");
    setActiveModal("register");
  };

  const closeModal = () => {
    setActiveModal(null);
    setLoginLoading(false);
    setRegisterLoading(false);
    setLoginError("");
    setRegisterError("");
    setRegisterNotice("");
  };

  const handleLoginChange = (event) => {
    const { name, value } = event.target;
    setLoginForm((prev) => ({ ...prev, [name]: value }));
    setLoginError("");
  };

  const handleRegisterChange = (event) => {
    const { name, value } = event.target;
    setRegisterForm((prev) => ({ ...prev, [name]: value }));
    setRegisterError("");
  };

  const handleLoginSubmit = async (event) => {
    event.preventDefault();
    setLoginLoading(true);
    setLoginError("");

    try {
      await login(loginForm);
      setActiveModal(null);
      navigate("/dashboard");
    } catch (err) {
      setLoginError(err.message || "Login failed. Please try again.");
    } finally {
      setLoginLoading(false);
    }
  };

  const handleRegisterSubmit = async (event) => {
    event.preventDefault();
    setRegisterLoading(true);
    setRegisterError("");
    setRegisterNotice("");

    try {
      await register(registerForm);
      setLoginForm({
        email: registerForm.email,
        password: "",
      });
      setRegisterForm({
        username: "",
        email: "",
        password: "",
        confirmPassword: "",
      });
      setActiveModal("login");
      setRegisterNotice("Account created successfully. Please sign in to continue.");
    } catch (err) {
      setRegisterError(err.message || "Registration failed. Please try again.");
    } finally {
      setRegisterLoading(false);
    }
  };

  return (
    <>
      <div className="min-h-screen overflow-x-hidden bg-[radial-gradient(circle_at_top,_#fff5f2,_#ffffff_42%,_#f5f5f4_100%)] text-gray-900">
        <div className="relative isolate">
          <div className="pointer-events-none absolute inset-x-0 top-0 h-[32rem] overflow-hidden">
            <div className="absolute left-1/2 top-[-7rem] h-72 w-72 -translate-x-[140%] rounded-full bg-red-200/60 blur-3xl" />
            <div className="absolute right-1/2 top-16 h-80 w-80 translate-x-[155%] rounded-full bg-orange-200/50 blur-3xl" />
            <div className="absolute left-1/2 top-72 h-56 w-[34rem] -translate-x-1/2 rounded-full bg-amber-100/50 blur-3xl" />
          </div>

          <Motion.nav
            initial={{ y: -20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.5 }}
            className="mx-auto flex w-full max-w-[1380px] flex-wrap items-center justify-between gap-4 px-4 py-5 sm:px-5 md:px-6"
          >
            <h1
              className="text-xl font-bold tracking-tight cursor-pointer hover:opacity-80 transition sm:text-2xl"
              onClick={() => navigate("/")}
            >
              Lost<span className="text-red-500">&</span>Found
            </h1>

            <div className="flex w-full items-center justify-end gap-3 text-sm sm:w-auto md:gap-6">
              <button
                onClick={openLoginModal}
                className="font-medium text-gray-600 transition hover:text-black"
              >
                Login
              </button>
              <button
                onClick={openRegisterModal}
                className="rounded-full bg-black px-4 py-2.5 font-medium text-white transition hover:scale-105 hover:bg-gray-800 sm:px-5"
              >
                Get Started
              </button>
            </div>
          </Motion.nav>

          <div className="mx-auto flex min-h-[calc(100vh-5.5rem)] w-full max-w-[1380px] flex-col justify-center px-4 pb-16 pt-4 sm:px-5 sm:pb-20 sm:pt-6 md:px-6">
            {logoutNotice && (
              <Motion.div
                initial={{ opacity: 0, y: -12 }}
                animate={{ opacity: 1, y: 0 }}
                className="mb-6 max-w-xl rounded-2xl border border-emerald-200 bg-emerald-50/90 px-4 py-3 text-sm font-medium text-emerald-700 shadow-[0_14px_30px_rgba(16,185,129,0.10)]"
              >
                {logoutNotice}
              </Motion.div>
            )}

            <div className="grid items-center gap-10 lg:grid-cols-[1.05fr_0.95fr] lg:gap-12">
              <div className="text-center lg:text-left">
                <Motion.h1
                  initial={{ y: 30, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: 0.3, duration: 0.6 }}
                  className="max-w-4xl text-4xl font-bold leading-[0.98] tracking-tight sm:text-5xl md:text-6xl lg:text-7xl"
                >
                  Never lose hope.{" "}
                  <span className="bg-gradient-to-r from-red-500 via-orange-500 to-amber-500 bg-clip-text text-transparent">
                    Find it fast.
                  </span>
                </Motion.h1>

                <Motion.p
                  initial={{ y: 20, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: 0.4, duration: 0.5 }}
                  className="mt-6 max-w-2xl text-base leading-relaxed text-gray-600 sm:text-lg md:text-xl lg:mx-0"
                >
                  Our intelligent system matches lost and found items using deep semantic
                  understanding, going far beyond simple keyword searches to find what
                  truly matters to you.
                </Motion.p>

                <Motion.div
                  initial={{ y: 20, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: 0.5, duration: 0.5 }}
                  className="mt-8 flex flex-col gap-3 sm:mt-10 sm:flex-row lg:justify-start"
                >
                  <button
                    onClick={openLoginModal}
                    className="w-full rounded-full bg-black px-6 py-3.5 text-base font-semibold text-white transition hover:scale-105 hover:bg-gray-800 hover:shadow-xl sm:w-auto sm:px-8 sm:py-4 sm:text-lg"
                  >
                    Report Lost Item
                  </button>

                  <button
                    onClick={openRegisterModal}
                    className="w-full rounded-full border-2 border-gray-200 bg-white/80 px-6 py-3.5 text-base font-semibold text-gray-900 transition hover:border-black hover:bg-gray-50 sm:w-auto sm:px-8 sm:py-4 sm:text-lg"
                  >
                    Create Free Account
                  </button>
                </Motion.div>

                <Motion.div
                  initial={{ y: 20, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: 0.58, duration: 0.5 }}
                  className="mt-8 flex flex-wrap justify-center gap-3 lg:justify-start"
                >
                  {highlights.map((highlight) => (
                    <div
                      key={highlight.label}
                      className={`rounded-full border border-white/80 bg-gradient-to-r ${highlight.tone} px-4 py-2 text-xs font-medium text-gray-700 shadow-sm sm:text-sm`}
                    >
                      {highlight.label}
                    </div>
                  ))}
                </Motion.div>
              </div>

              <Motion.div
                initial={{ opacity: 0, x: 30 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.35, duration: 0.7 }}
                className="relative mx-auto w-full max-w-lg lg:max-w-none"
              >
                <div className="relative overflow-hidden rounded-[2rem] border border-white/70 bg-white/75 p-4 shadow-[0_30px_90px_-40px_rgba(20,20,20,0.35)] backdrop-blur-xl sm:p-6">
                  <div className="absolute inset-0 bg-[linear-gradient(135deg,rgba(239,68,68,0.06),rgba(251,146,60,0.02),rgba(255,255,255,0.5))]" />

                  <div className="relative">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <p className="text-xs font-semibold uppercase tracking-[0.24em] text-gray-400">
                          Live Preview
                        </p>
                        <h2 className="mt-2 text-xl font-bold text-gray-900 sm:text-2xl">
                          Smart recovery board
                        </h2>
                      </div>
                      <div className="rounded-full bg-red-50 px-3 py-1 text-sm font-semibold text-red-600">
                        Active
                      </div>
                    </div>

                    <div className="mt-6 space-y-4">
                      <div className="rounded-2xl border border-red-100 bg-gradient-to-r from-red-50 to-orange-50 p-4">
                        <div className="flex flex-wrap items-center justify-between gap-4">
                          <div>
                            <p className="text-sm font-semibold uppercase tracking-wide text-red-600">
                              Possible match
                            </p>
                            <h3 className="mt-1 text-base font-semibold text-gray-900 sm:text-lg">
                              Black backpack near engineering block
                            </h3>
                          </div>
                          <div className="rounded-full bg-white px-3 py-1 text-sm font-bold text-gray-900 shadow-sm">
                            96%
                          </div>
                        </div>
                        <p className="mt-3 text-sm leading-relaxed text-gray-600">
                          Similar color, brand tag, front zipper shape, and reported time window.
                        </p>
                      </div>

                      <div className="grid gap-4 sm:grid-cols-2">
                        <div className="rounded-2xl border border-gray-100 bg-white p-4 shadow-sm">
                          <p className="text-sm text-gray-500">Reported today</p>
                          <p className="mt-2 text-3xl font-bold text-gray-900">128</p>
                          <p className="mt-1 text-sm text-gray-500">new lost and found submissions</p>
                        </div>
                        <div className="rounded-2xl border border-gray-100 bg-zinc-950 p-4 text-white shadow-sm">
                          <p className="text-sm text-zinc-400">Average match time</p>
                          <p className="mt-2 text-3xl font-bold">&lt; 2 min</p>
                          <p className="mt-1 text-sm text-zinc-400">from report to first smart suggestion</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </Motion.div>
            </div>

            <Motion.div
              initial={{ y: 30, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.65, duration: 0.5 }}
              className="mt-10 grid gap-4 rounded-[2rem] border border-white/70 bg-white/60 p-5 shadow-sm backdrop-blur sm:mt-14 sm:p-6 md:grid-cols-3"
            >
              <div className="text-center md:text-left">
                <p className="text-3xl font-bold text-red-500 md:text-4xl">98%</p>
                <p className="mt-1 text-sm text-gray-500">Match Rate</p>
              </div>
              <div className="text-center md:text-left">
                <p className="text-3xl font-bold text-red-500 md:text-4xl">&lt;2min</p>
                <p className="mt-1 text-sm text-gray-500">Avg. Match Time</p>
              </div>
              <div className="text-center md:text-left">
                <p className="text-3xl font-bold text-red-500 md:text-4xl">10K+</p>
                <p className="mt-1 text-sm text-gray-500">Items Reunited</p>
              </div>
            </Motion.div>
          </div>
        </div>

        <Motion.section
          initial={{ y: 40, opacity: 0 }}
          whileInView={{ y: 0, opacity: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="border-t border-black/5 bg-white/55 px-4 py-16 sm:px-6 sm:py-20 md:px-8"
        >
          <div className="mx-auto max-w-6xl">
            <div className="mx-auto max-w-2xl text-center">
              <p className="text-sm font-semibold uppercase tracking-[0.24em] text-red-500">
                How it works
              </p>
              <h2 className="mt-4 text-3xl font-bold text-gray-900 md:text-4xl">
                A calm, simple path from loss to recovery
              </h2>
              <p className="mt-4 text-base leading-relaxed text-gray-500 md:text-lg">
                Built to reduce panic and make next steps obvious, even when the item details are fuzzy.
              </p>
            </div>

            <div className="mt-12 grid gap-6 md:mt-14 md:grid-cols-3 md:gap-8">
              {steps.map((item, index) => (
                <Motion.div
                  key={item.step}
                  whileHover={{ y: -6 }}
                  transition={{ duration: 0.2 }}
                  className="relative overflow-hidden rounded-[1.75rem] border border-gray-100 bg-white p-6 shadow-[0_24px_70px_-45px_rgba(20,20,20,0.45)] sm:p-7"
                >
                  <div className="absolute right-0 top-0 h-24 w-24 rounded-bl-[2rem] bg-gradient-to-br from-red-50 to-transparent" />
                  <div className="relative">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <p className="text-3xl font-bold text-red-500">{item.step}</p>
                      <span className="rounded-full bg-gray-100 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-gray-500">
                        Step {index + 1}
                      </span>
                    </div>
                    <h3 className="mt-6 text-xl font-semibold text-gray-900">{item.title}</h3>
                    <p className="mt-3 text-sm leading-relaxed text-gray-500">{item.desc}</p>
                  </div>
                </Motion.div>
              ))}
            </div>
          </div>
        </Motion.section>

        <div className="border-t border-black/5 py-8 text-center text-sm text-gray-400">
          {"\u00A9"} {new Date().getFullYear()} Lost & Found
        </div>
      </div>

      <AnimatePresence>
        {activeModal === "login" && (
          <Motion.div
            {...overlayAnimation}
            className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/50 p-4 backdrop-blur-sm"
            onClick={closeModal}
          >
            <Motion.div
              {...cardAnimation}
              className="my-6 w-full max-w-md rounded-3xl bg-white p-5 shadow-2xl sm:my-10 sm:p-8"
              onClick={(event) => event.stopPropagation()}
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-sm font-semibold uppercase tracking-[0.2em] text-red-500">
                    Welcome Back
                  </p>
                  <h2 className="mt-2 text-2xl font-bold text-gray-900">
                    Sign in to continue
                  </h2>
                  <p className="mt-2 text-sm text-gray-500">
                    Jump back in and report or track your items without leaving this page.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={closeModal}
                  className="text-xl leading-none text-gray-400 hover:text-gray-700"
                  aria-label="Close login dialog"
                >
                  x
                </button>
              </div>

              <form onSubmit={handleLoginSubmit} className="mt-8 space-y-5">
                {registerNotice && (
                  <div className="rounded-md bg-green-50 p-3 text-sm text-green-700">
                    {registerNotice}
                  </div>
                )}

                {loginError && (
                  <div className="rounded-md bg-red-50 p-3 text-sm text-red-600">
                    {loginError}
                  </div>
                )}

                <FormField
                  id="landing-email"
                  name="email"
                  type="email"
                  label="Email"
                  value={loginForm.email}
                  onChange={handleLoginChange}
                  placeholder="you@example.com"
                />
                <FormField
                  id="landing-password"
                  name="password"
                  type="password"
                  label="Password"
                  value={loginForm.password}
                  onChange={handleLoginChange}
                  placeholder="********"
                />

                <button
                  type="submit"
                  disabled={loginLoading}
                  className="w-full rounded-full bg-black px-5 py-3 font-medium text-white transition hover:bg-gray-800 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {loginLoading ? "Signing in..." : "Login"}
                </button>
              </form>

              <div className="mt-6 flex flex-col gap-3 text-sm sm:flex-row sm:items-center sm:justify-between sm:gap-4">
                <button
                  type="button"
                  onClick={closeModal}
                  className="text-gray-500 hover:text-gray-800"
                >
                  Maybe later
                </button>
                <button
                  type="button"
                  onClick={openRegisterModal}
                  className="font-medium text-black hover:underline"
                >
                  Create account
                </button>
              </div>
            </Motion.div>
          </Motion.div>
        )}

        {activeModal === "register" && (
          <Motion.div
            {...overlayAnimation}
            className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/50 p-4 backdrop-blur-sm"
            onClick={closeModal}
          >
            <Motion.div
              {...cardAnimation}
              className="my-6 w-full max-w-md rounded-3xl bg-white p-5 shadow-2xl sm:my-10 sm:p-8"
              onClick={(event) => event.stopPropagation()}
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-sm font-semibold uppercase tracking-[0.2em] text-orange-500">
                    Get Started
                  </p>
                  <h2 className="mt-2 text-2xl font-bold text-gray-900">
                    Create your free account
                  </h2>
                  <p className="mt-2 text-sm text-gray-500">
                    Join in seconds and start tracking lost or found items from one dashboard.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={closeModal}
                  className="text-xl leading-none text-gray-400 hover:text-gray-700"
                  aria-label="Close register dialog"
                >
                  x
                </button>
              </div>

              <form onSubmit={handleRegisterSubmit} className="mt-8 space-y-5">
                {registerError && (
                  <div className="rounded-md bg-red-50 p-3 text-sm text-red-600">
                    {registerError}
                  </div>
                )}

                <FormField
                  id="register-username"
                  name="username"
                  label="Username"
                  value={registerForm.username}
                  onChange={handleRegisterChange}
                  placeholder="johndoe"
                />
                <FormField
                  id="register-email"
                  name="email"
                  type="email"
                  label="Email"
                  value={registerForm.email}
                  onChange={handleRegisterChange}
                  placeholder="you@example.com"
                />
                <FormField
                  id="register-password"
                  name="password"
                  type="password"
                  label="Password"
                  value={registerForm.password}
                  onChange={handleRegisterChange}
                  placeholder="********"
                />
                <FormField
                  id="register-confirm-password"
                  name="confirmPassword"
                  type="password"
                  label="Confirm Password"
                  value={registerForm.confirmPassword}
                  onChange={handleRegisterChange}
                  placeholder="********"
                />

                <button
                  type="submit"
                  disabled={registerLoading}
                  className="w-full rounded-full bg-black px-5 py-3 font-medium text-white transition hover:bg-gray-800 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {registerLoading ? "Creating account..." : "Create Account"}
                </button>
              </form>

              <div className="mt-6 flex flex-col gap-3 text-sm sm:flex-row sm:items-center sm:justify-between sm:gap-4">
                <button
                  type="button"
                  onClick={closeModal}
                  className="text-gray-500 hover:text-gray-800"
                >
                  Maybe later
                </button>
                <button
                  type="button"
                  onClick={openLoginModal}
                  className="font-medium text-black hover:underline"
                >
                  Already have an account?
                </button>
              </div>
            </Motion.div>
          </Motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default Landing;
