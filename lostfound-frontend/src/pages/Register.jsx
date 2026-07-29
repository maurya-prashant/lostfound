import { useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import AuthShell from "../components/AuthShell";
import FormField from "../components/FormField";
import { useAuth } from "../hooks/useAuth";

const Register = () => {
  const navigate = useNavigate();
  const { register, isAuthenticated } = useAuth();
  const [formData, setFormData] = useState({
    username: "",
    email: "",
    password: "",
    confirmPassword: "",
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      await register(formData);
      navigate("/login", {
        state: {
          email: formData.email,
          message: "Account created successfully. Please sign in to continue.",
        },
      });
    } catch (err) {
      setError(err.message || "Registration failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  if (isAuthenticated) {
    return <Navigate to="/" replace />;
  }

  return (
    <AuthShell
      title="Create account"
      subtitle="Create your account"
      submitLabel="Create Account"
      loadingLabel="Creating account..."
      error={error}
      loading={loading}
      footerText="Already have an account?"
      footerLinkLabel="Sign in"
      footerLinkTo="/login"
      onBackHome={() => navigate("/")}
      onSubmit={handleSubmit}
    >
      <FormField
        id="username"
        name="username"
        label="Username"
        value={formData.username}
        onChange={handleChange}
        placeholder="johndoe"
      />
      <FormField
        id="email"
        name="email"
        type="email"
        label="Email"
        value={formData.email}
        onChange={handleChange}
        placeholder="you@example.com"
      />
      <FormField
        id="password"
        name="password"
        type="password"
        label="Password"
        value={formData.password}
        onChange={handleChange}
        placeholder="********"
      />
      <FormField
        id="confirmPassword"
        name="confirmPassword"
        type="password"
        label="Confirm Password"
        value={formData.confirmPassword}
        onChange={handleChange}
        placeholder="********"
      />
    </AuthShell>
  );
};

export default Register;
