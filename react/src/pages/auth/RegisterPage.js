import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import FloatingInput from "../../components/common/FloatingInput";
import Loader from "../../components/common/Loader";
import { authApi } from "../../services/api";
import { isEmail, isMobile, isStrongPassword } from "../../utils/validators";

const initialState = {
  name: "",
  email: "",
  mobile: "",
  password: "",
  confirmPassword: ""
};

const RegisterPage = () => {
  const [form, setForm] = useState(initialState);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const validate = () => {
    const nextErrors = {};
    if (!form.name.trim()) nextErrors.name = "Name is required";
    if (!isEmail(form.email)) nextErrors.email = "Enter a valid email";
    if (!isMobile(form.mobile)) nextErrors.mobile = "Enter valid mobile (10-15 digits)";
    if (!isStrongPassword(form.password)) nextErrors.password = "At least 8 characters required";
    if (form.password !== form.confirmPassword) nextErrors.confirmPassword = "Passwords do not match";
    return nextErrors;
  };

  const onChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    const nextErrors = validate();
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;

    setLoading(true);
    try {
      await authApi.register(form);
      toast.success("Registration successful. Please login.");
      setForm(initialState);
      navigate("/login");
    } catch (error) {
      toast.error(error?.response?.data?.message || "Registration failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="center-wrap">
      <div className="card auth-card glass">
        <h1>Create your account---</h1>
        <p className="muted-text">Start your premium AI companion experience.</p>
        <form className="form-grid" onSubmit={onSubmit}>
          <FloatingInput label="Full Name" name="name" value={form.name} onChange={onChange} error={errors.name} />
          <FloatingInput label="Email Address" name="email" value={form.email} onChange={onChange} error={errors.email} />
          <FloatingInput label="Mobile Number" name="mobile" value={form.mobile} onChange={onChange} error={errors.mobile} />
          <FloatingInput label="Password" name="password" value={form.password} onChange={onChange} type="password" error={errors.password} />
          <FloatingInput
            label="Confirm Password"
            name="confirmPassword"
            value={form.confirmPassword}
            onChange={onChange}
            type="password"
            error={errors.confirmPassword}
          />
          <button type="submit" className="btn btn-primary" disabled={loading}>
            {loading ? "Creating..." : "Create Account"}
          </button>
        </form>
        {loading ? <Loader label="Registering..." /> : null}
        <p className="switch-line">
          Already have an account? <Link to="/login">Login</Link>
        </p>
      </div>
    </section>
  );
};

export default RegisterPage;
