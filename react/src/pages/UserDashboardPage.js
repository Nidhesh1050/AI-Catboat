import { useMemo, useState } from "react";
import { toast } from "react-toastify";
import { useAuth } from "../context/AuthContext";
import { userApi } from "../services/api";

const UserDashboardPage = () => {
  const { user, setUser, logout } = useAuth();
  const [form, setForm] = useState({
    name: user?.name || "",
    mobile: user?.mobile || ""
  });
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);

  const initials = useMemo(() => (user?.name || "U").slice(0, 1).toUpperCase(), [user]);

  const updateProfile = async () => {
    if (!user?._id) return;
    setLoading(true);
    try {
      const updated = await userApi.updateUser(user._id, {
        name: form.name,
        mobile: form.mobile
      });
      setUser(updated?.data);
      toast.success("Profile updated.");
    } catch (error) {
      toast.error(error?.response?.data?.message || "Update failed");
    } finally {
      setLoading(false);
    }
  };

  const uploadProfileImage = async () => {
    if (!user?._id || !file) return;
    const formData = new FormData();
    formData.append("picture", file);
    formData.append("address", "N/A");
    formData.append("age", "18");
    formData.append("userId", user._id);
    try {
      await userApi.uploadProfile(formData);
      toast.success("Profile image uploaded.");
    } catch (error) {
      toast.error(error?.response?.data?.message || "Upload failed");
    }
  };

  return (
    <section className="page-section">
      <div className="card dashboard-card glass">
        <div className="dashboard-head">
          <div className="avatar-large">{initials}</div>
          <div>
            <h2>{user?.name || "User"}</h2>
            <p className="muted-text">{user?.email}</p>
          </div>
        </div>
        <div className="form-grid">
          <label>Name</label>
          <input value={form.name} onChange={(e) => setForm((s) => ({ ...s, name: e.target.value }))} />
          <label>Email</label>
          <input value={user?.email || ""} disabled />
          <label>Mobile</label>
          <input value={form.mobile} onChange={(e) => setForm((s) => ({ ...s, mobile: e.target.value }))} />
        </div>
        <div className="row gap-sm">
          <button className="btn btn-primary" onClick={updateProfile} disabled={loading}>
            {loading ? "Saving..." : "Edit profile"}
          </button>
          <label className="btn btn-outline">
            Upload image
            <input type="file" hidden accept="image/*" onChange={(e) => setFile(e.target.files?.[0] || null)} />
          </label>
          <button className="btn btn-outline" onClick={uploadProfileImage}>
            Save image
          </button>
          <button className="btn btn-danger" onClick={logout}>
            Logout
          </button>
        </div>
      </div>
    </section>
  );
};

export default UserDashboardPage;
