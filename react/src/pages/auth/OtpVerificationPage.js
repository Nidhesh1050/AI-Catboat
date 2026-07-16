import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import FloatingInput from "../../components/common/FloatingInput";
import { authApi } from "../../services/api";

const OtpVerificationPage = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    email: location.state?.email || "",
    otp: ""
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const onSubmit = async (e) => {
    e.preventDefault();
    if (!form.email || !form.otp) {
      setError("Email and OTP are required.");
      return;
    }
    setError("");
    setLoading(true);
    try {
      await authApi.verifyOtp(form);
      toast.success("OTP verified.");
      navigate("/reset-password", { state: { email: form.email } });
    } catch (err) {
      toast.error(err?.response?.data?.message || "Invalid OTP");
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="center-wrap">
      <div className="card auth-card glass">
        <h1>Verify OTP</h1>
        <p className="muted-text">Enter the OTP you received by email.</p>
        <form className="form-grid" onSubmit={onSubmit}>
          <FloatingInput label="Email Address" name="email" value={form.email} onChange={(e) => setForm((s) => ({ ...s, email: e.target.value }))} />
          <FloatingInput label="One-time password" name="otp" value={form.otp} onChange={(e) => setForm((s) => ({ ...s, otp: e.target.value }))} error={error} />
          <button className="btn btn-primary" type="submit" disabled={loading}>
            {loading ? "Verifying..." : "Verify OTP"}
          </button>
        </form>
        <p className="switch-line">
          Didn&apos;t get OTP? <Link to="/forgot-password">Resend</Link>
        </p>
      </div>
    </section>
  );
};

export default OtpVerificationPage;
