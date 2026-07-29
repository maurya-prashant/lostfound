import { Link } from "react-router-dom";

const NotFound = () => {
  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
      <div className="max-w-lg text-center bg-white border rounded-2xl shadow-sm p-10">
        <p className="text-sm uppercase tracking-[0.3em] text-gray-400 mb-4">404</p>
        <h1 className="text-3xl font-bold text-gray-900">Page not found</h1>
        <p className="mt-4 text-gray-600">
          The page you were looking for does not exist or may have moved.
        </p>
        <Link
          to="/"
          className="inline-flex mt-8 bg-black text-white px-6 py-3 rounded-full font-medium hover:bg-gray-800 transition"
        >
          Return home
        </Link>
      </div>
    </div>
  );
};

export default NotFound;
