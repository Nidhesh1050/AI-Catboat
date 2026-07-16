import { useEffect, useMemo, useState } from "react";
import { toast } from "react-toastify";
import Loader from "../components/common/Loader";
import { userApi } from "../services/api";

const AdminUsersPage = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [editingId, setEditingId] = useState("");

  //hello changes
  const [editDraft, setEditDraft] = useState({ name: "", mobile: "" });

  const loadUsers = async () => {
    setLoading(true);
    try {
      const data = await userApi.getUsers();
      setUsers(Array.isArray(data?.data) ? data.data : []);
    } catch (error) {
      toast.error(error?.response?.data?.message || "Failed to load users");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUsers();
  }, []);

  const filtered = useMemo(() => {
    const s = search.toLowerCase();
    return users.filter((u) => `${u.name} ${u.email} ${u.mobile}`.toLowerCase().includes(s));
  }, [users, search]);

  const onDelete = async (id) => {
    try {
      await userApi.deleteUser(id);
      setUsers((prev) => prev.filter((u) => u._id !== id));
      toast.success("User deleted");
    } catch (error) {
      toast.error(error?.response?.data?.message || "Delete failed");
    }
  };

  const startEdit = (u) => {
    setEditingId(u._id);
    setEditDraft({ name: u.name || "", mobile: u.mobile || "" });
  };

  const saveEdit = async () => {
    try {
      const res = await userApi.updateUser(editingId, editDraft);
      setUsers((prev) => prev.map((u) => (u._id === editingId ? { ...u, ...res.data } : u)));
      setEditingId("");
      toast.success("User updated");
    } catch (error) {
      toast.error(error?.response?.data?.message || "Update failed");
    }
  };

  if (loading) return <Loader label="Loading users..." />;

  return (
    <section className="page-section">
      <div className="card glass">
        <div className="row-between">
          <h2>User Management</h2>
          <input className="search-input" placeholder="Search users..." value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Mobile</th>
                <th>Role</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((u) => (
                <tr key={u._id}>
                  <td>{editingId === u._id ? <input value={editDraft.name} onChange={(e) => setEditDraft((s) => ({ ...s, name: e.target.value }))} /> : u.name}</td>
                  <td>{u.email}</td>
                  <td>
                    {editingId === u._id ? (
                      <input value={editDraft.mobile} onChange={(e) => setEditDraft((s) => ({ ...s, mobile: e.target.value }))} />
                    ) : (
                      u.mobile
                    )}
                  </td>
                  <td>{u.role || "USER"}</td>
                  <td className="action-cell">
                    {editingId === u._id ? (
                      <button className="btn btn-primary" onClick={saveEdit}>
                        Save
                      </button>
                    ) : (
                      <button className="btn btn-outline" onClick={() => startEdit(u)}>
                        Edit
                      </button>
                    )}
                    <button className="btn btn-danger" onClick={() => onDelete(u._id)}>
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
};

export default AdminUsersPage;
