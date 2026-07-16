import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import FloatingInput from "../../components/common/FloatingInput";
import Loader from "../../components/common/Loader";
import { useAuth } from "../../context/AuthContext";
import { authApi } from "../../services/api";
import { isEmail } from "../../utils/validators";

const LoginPage = () => {
  const [form, setForm] = useState({ email: "", password: "" });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const auth = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const onChange = (e) => setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));

  const onSubmit = async (e) => {
    e.preventDefault();
    const nextErrors = {};
    if (!isEmail(form.email)) nextErrors.email = "Valid email required";
    if (!form.password) nextErrors.password = "Password is required";
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;

    setLoading(true);
    try {
      const data = await authApi.login(form);
      auth.login(data?.data);
      toast.success("Welcome back!");
      navigate(location.state?.from || "/characters");
    } catch (error) {
      if (!error?.response) {
        toast.error("Cannot reach server. Check backend URL/CORS and try again.");
      } else {
        toast.error(error?.response?.data?.message || "Login failed");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="center-wrap">
      <div className="card auth-card glass">
        <h1>Welcome back</h1>
        <p className="muted-text">Login to continue your conversation.</p>
        <form className="form-grid" onSubmit={onSubmit}>
          <FloatingInput label="Email Address" name="email" value={form.email} onChange={onChange} error={errors.email} />
          <FloatingInput label="Password" name="password" value={form.password} onChange={onChange} type="password" error={errors.password} />
          <button type="submit" className="btn btn-primary" disabled={loading}>
            {loading ? "Signing in..." : "Login"}
          </button>
        </form>
        {loading ? <Loader label="Authenticating..." /> : null}
        <div className="row-between">
          <Link to="/forgot-password">Forgot password?</Link>
          <Link to="/register">Create account</Link>
        </div>
      </div>
    </section>
  );
};

export default LoginPage;
