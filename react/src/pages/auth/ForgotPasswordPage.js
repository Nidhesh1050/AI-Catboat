import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import FloatingInput from "../../components/common/FloatingInput";
import { authApi } from "../../services/api";
import { isEmail } from "../../utils/validators";

const ForgotPasswordPage = () => {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const onSubmit = async (e) => {
    e.preventDefault();
    if (!isEmail(email)) {
      setError("Enter a valid email");
      return;
    }
    setError("");
    setLoading(true);
    try {
      await authApi.forgotPassword({ email });
      toast.success("OTP sent to email.");
      navigate("/verify-otp", { state: { email } });
    } catch (err) {
      toast.error(err?.response?.data?.message || "Unable to send OTP");
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="center-wrap">
      <div className="card auth-card glass">
        <h1>Forgot password</h1>
        <p className="muted-text">We will send an OTP to your email.</p>
        <form className="form-grid" onSubmit={onSubmit}>
          <FloatingInput label="Email Address" name="email" value={email} onChange={(e) => setEmail(e.target.value)} error={error} />
          <button type="submit" className="btn btn-primary" disabled={loading}>
            {loading ? "Sending..." : "Send OTP"}
          </button>
        </form>
      </div>
    </section>
  );
};

export default ForgotPasswordPage;
