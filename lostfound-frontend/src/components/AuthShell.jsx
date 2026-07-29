import { Link } from "react-router-dom";

const AuthShell = ({
  title,
  subtitle,
  submitLabel,
  loadingLabel,
  error,
  loading,
  footerText,
  footerLinkLabel,
  footerLinkTo,
  onBackHome,
  onSubmit,
  children,
}) => {
  return (
    <div className="min-h-screen overflow-x-hidden bg-[radial-gradient(circle_at_top,_#fff5f2,_#ffffff_45%,_#f5f5f4_100%)] px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto flex min-h-[calc(100vh-4rem)] w-full max-w-6xl items-center">
        <div className="grid w-full items-center gap-8 lg:grid-cols-[0.95fr_0.75fr] lg:gap-14">
          <div className="hidden lg:block">
            <p className="text-sm font-semibold uppercase tracking-[0.28em] text-red-500">
              Lost and Found
            </p>
            <h1 className="mt-5 max-w-xl text-5xl font-bold leading-[0.95] tracking-tight text-gray-900">
              Recover what matters with a calmer, smarter workflow.
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-gray-600">
              Sign in to manage reports, review matches, and reconnect lost items with
              their owners from one place.
            </p>

            <div className="mt-10 grid max-w-xl gap-4 sm:grid-cols-3">
              <div className="rounded-3xl border border-white/70 bg-white/80 p-5 shadow-sm backdrop-blur">
                <p className="text-3xl font-bold text-red-500">98%</p>
                <p className="mt-2 text-sm text-gray-500">match confidence</p>
              </div>
              <div className="rounded-3xl border border-white/70 bg-white/80 p-5 shadow-sm backdrop-blur">
                <p className="text-3xl font-bold text-red-500">&lt;2m</p>
                <p className="mt-2 text-sm text-gray-500">average first result</p>
              </div>
              <div className="rounded-3xl border border-white/70 bg-white/80 p-5 shadow-sm backdrop-blur">
                <p className="text-3xl font-bold text-red-500">10K+</p>
                <p className="mt-2 text-sm text-gray-500">items reunited</p>
              </div>
            </div>
          </div>

          <div className="mx-auto w-full max-w-md">
            <div className="mb-6 text-center sm:mb-8">
              <button
                type="button"
                className="text-2xl font-bold cursor-pointer"
                onClick={onBackHome}
              >
                Lost&Found
              </button>
              <p className="mt-2 text-gray-500">{subtitle}</p>
            </div>

            <div className="rounded-[1.75rem] border border-white/70 bg-white/85 p-5 shadow-[0_28px_90px_-45px_rgba(20,20,20,0.45)] backdrop-blur sm:p-8">
              <form onSubmit={onSubmit} className="space-y-5">
                {error && (
                  <div className="rounded-xl bg-red-50 p-3 text-sm text-red-600">
                    {error}
                  </div>
                )}

                <div>
                  <h1 className="text-2xl font-semibold text-gray-900">{title}</h1>
                  <p className="mt-2 text-sm leading-relaxed text-gray-500">
                    Continue to your dashboard and keep track of every report in one
                    place.
                  </p>
                </div>

                {children}

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full rounded-full bg-black py-3 font-medium text-white transition hover:bg-gray-800 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {loading ? loadingLabel : submitLabel}
                </button>
              </form>

              <p className="mt-6 text-center text-sm text-gray-600">
                {footerText}{" "}
                <Link to={footerLinkTo} className="text-black font-medium hover:underline">
                  {footerLinkLabel}
                </Link>
              </p>
            </div>

            <p className="mt-6 text-center">
              <button
                type="button"
                onClick={onBackHome}
                className="text-sm text-gray-500 hover:text-gray-700"
              >
                Back to home
              </button>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AuthShell;
