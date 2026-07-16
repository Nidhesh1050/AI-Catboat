import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import FloatingInput from "../../components/common/FloatingInput";
import { authApi } from "../../services/api";
import { isStrongPassword } from "../../utils/validators";

const ResetPasswordPage = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    email: location.state?.email || "",
    newPassword: "",
    confirmPassword: ""
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const onChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    const nextErrors = {};
    if (!form.email) nextErrors.email = "Email required";
    if (!isStrongPassword(form.newPassword)) nextErrors.newPassword = "At least 8 characters required";
    if (form.newPassword !== form.confirmPassword) nextErrors.confirmPassword = "Passwords must match";
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;

    setLoading(true);
    try {
      await authApi.resetPassword(form);
      toast.success("Password updated. Please login.");
      navigate("/login");
    } catch (err) {
      toast.error(err?.response?.data?.message || "Password reset failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="center-wrap">
      <div className="card auth-card glass">
        <h1>Reset password</h1>
        <p className="muted-text">Create a strong new password for your account.</p>
        <form className="form-grid" onSubmit={onSubmit}>
          <FloatingInput label="Email Address" name="email" value={form.email} onChange={onChange} error={errors.email} />
          <FloatingInput label="New Password" name="newPassword" value={form.newPassword} onChange={onChange} type="password" error={errors.newPassword} />
          <FloatingInput
            label="Confirm New Password"
            name="confirmPassword"
            value={form.confirmPassword}
            onChange={onChange}
            type="password"
            error={errors.confirmPassword}
          />
          <button type="submit" className="btn btn-primary" disabled={loading}>
            {loading ? "Updating..." : "Reset Password"}
          </button>
        </form>
      </div>
    </section>
  );
};

export default ResetPasswordPage;
