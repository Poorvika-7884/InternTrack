
import { useEffect, useState } from "react";
import "./App.css";

const API = "http://localhost:5000/api";

function App() {
  const [token, setToken] = useState(localStorage.getItem("token") || "");

  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("user") || "null");
    } catch {
      return null;
    }
  });

  const [page, setPage] = useState("login");
  const [activePage, setActivePage] = useState("Dashboard");
  const [applications, setApplications] = useState([]);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [company, setCompany] = useState("");
  const [role, setRole] = useState("");
  const [location, setLocation] = useState("");
  const [status, setStatus] = useState("Applied");

  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");

  const [editingId, setEditingId] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  // Authentication
  async function authRequest(endpoint) {
    const body = endpoint === "register"
      ? { name: name.trim(), email: email.trim(), password }
      : { email: email.trim(), password };

    const response = await fetch(`${API}/auth/${endpoint}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Authentication failed");
    }

    return data;
  }

  async function handleAuth(e) {
    e.preventDefault();
    setMessage("");
    setLoading(true);

    try {
      if (page === "register") {
        await authRequest("register");
        setMessage("Account created successfully. Please log in.");
        setPage("login");
        setName("");
        setPassword("");
      } else {
        const data = await authRequest("login");

        localStorage.setItem("token", data.token);
        localStorage.setItem("user", JSON.stringify(data.user));

        setToken(data.token);
        setUser(data.user);
        setPassword("");
        setActivePage("Dashboard");
      }
    } catch (error) {
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  }

  // API request
  async function apiRequest(endpoint, options = {}) {
    const response = await fetch(`${API}${endpoint}`, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
        ...options.headers,
      },
    });

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      if (response.status === 401) {
        logout();
        throw new Error("Your session has expired. Please log in again.");
      }

      throw new Error(data.message || "Request failed");
    }

    return data;
  }

  // Load applications
  async function loadApplications() {
    try {
      const data = await apiRequest("/applications");
      setApplications(Array.isArray(data) ? data : []);
    } catch (error) {
      setMessage(error.message);
    }
  }

  useEffect(() => {
    if (token) {
      loadApplications();
    }
  }, [token]);

  // Logout
  function logout() {
    localStorage.removeItem("token");
    localStorage.removeItem("user");

    setToken("");
    setUser(null);
    setApplications([]);
    setPage("login");
    setActivePage("Dashboard");
    setMessage("");
  }

  // Open Add Application
  function openAddModal() {
    setEditingId(null);
    setCompany("");
    setRole("");
    setLocation("");
    setStatus("Applied");
    setMessage("");
    setShowModal(true);
  }

  // Close modal
  function closeModal() {
    setShowModal(false);
    setEditingId(null);
    setCompany("");
    setRole("");
    setLocation("");
    setStatus("Applied");
  }

  // Add or update application
  async function handleSubmit(e) {
    e.preventDefault();

    if (!company.trim() || !role.trim()) {
      setMessage("Please enter both company and role.");
      return;
    }

    setLoading(true);

    try {
      const editing = Boolean(editingId);

      await apiRequest(
        editing
          ? `/applications/${editingId}`
          : "/applications",
        {
          method: editing ? "PUT" : "POST",
          body: JSON.stringify({
            company: company.trim(),
            role: role.trim(),
            location: location.trim(),
            status,
          }),
        }
      );

      closeModal();
      setMessage("");
      await loadApplications();
    } catch (error) {
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  }

  // Edit application
  function editApplication(item) {
    setCompany(item.company || "");
    setRole(item.role || "");
    setLocation(item.location || "");
    setStatus(item.status || "Applied");
    setEditingId(item.id);
    setMessage("");
    setShowModal(true);
  }

  // Delete application
  async function deleteApplication(id) {
    if (!window.confirm("Are you sure you want to delete this application?")) {
      return;
    }

    try {
      await apiRequest(`/applications/${id}`, {
        method: "DELETE",
      });

      await loadApplications();
    } catch (error) {
      setMessage(error.message);
    }
  }

  // Search and filter
  const filtered = applications.filter((item) => {
    const searchText = search.toLowerCase();

    const companyName = (item.company || "").toLowerCase();
    const roleName = (item.role || "").toLowerCase();
    const locationName = (item.location || "").toLowerCase();

    return (
      (
        companyName.includes(searchText) ||
        roleName.includes(searchText) ||
        locationName.includes(searchText)
      ) &&
      (filter === "All" || item.status === filter)
    );
  });

  // Dashboard counts
  const count = (value) =>
    applications.filter((item) => item.status === value).length;

  const firstName =
    user?.name?.trim()?.split(" ")[0] || "Student";

  // Authentication screen
  if (!token) {
    return (
      <div className="auth-page">
        <div className="auth-decoration decoration-one"></div>
        <div className="auth-decoration decoration-two"></div>

        <div className="auth-card">
          <div className="brand-logo">IT</div>

          <h1>InternTrack</h1>

          <p className="auth-subtitle">
            Your career journey, organized in one place.
          </p>

          <div className="auth-tabs">
            <button
              type="button"
              className={page === "login" ? "active-tab" : ""}
              onClick={() => {
                setPage("login");
                setMessage("");
              }}
            >
              Sign In
            </button>

            <button
              type="button"
              className={page === "register" ? "active-tab" : ""}
              onClick={() => {
                setPage("register");
                setMessage("");
              }}
            >
              Create Account
            </button>
          </div>

          <h2>
            {page === "login"
              ? "Welcome back!"
              : "Create your account"}
          </h2>

          <p className="auth-description">
            {page === "login"
              ? "Enter your details to access your dashboard."
              : "Start managing your internship applications today."}
          </p>

          <form onSubmit={handleAuth} className="auth-form">
            {page === "register" && (
              <label>
                Full Name

                <input
                  type="text"
                  placeholder="Enter your full name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </label>
            )}

            <label>
              Email Address

              <input
                type="email"
                placeholder="Enter your email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </label>

            <label>
              Password

              <input
                type="password"
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                minLength={8}
                required
              />
            </label>

            <button
              type="submit"
              className="auth-submit"
              disabled={loading}
            >
              {loading
                ? "Please wait..."
                : page === "login"
                  ? "Sign In →"
                  : "Create Account →"}
            </button>
          </form>

          {message && <p className="message">{message}</p>}

          <p className="auth-footer">
            © 2026 InternTrack. All rights reserved.
          </p>
        </div>
      </div>
    );
  }

  // Main Dashboard
  return (
    <div className="dashboard-layout">

      {/* Sidebar */}
      <aside className="sidebar">
        <div className="sidebar-brand">
          <div className="sidebar-logo">IT</div>

          <div>
            <h2>InternTrack</h2>
            <span>Career workspace</span>
          </div>
        </div>

        <div className="sidebar-label">MENU</div>

        <nav className="sidebar-nav">
          <button
            className={
              activePage === "Dashboard"
                ? "nav-item active"
                : "nav-item"
            }
            onClick={() => {
              setActivePage("Dashboard");
              setMessage("");
            }}
          >
            <span className="nav-icon">▦</span>
            Dashboard
          </button>

          <button
            className={
              activePage === "My Applications"
                ? "nav-item active"
                : "nav-item"
            }
            onClick={() => {
              setActivePage("My Applications");
              setMessage("");
            }}
          >
            <span className="nav-icon">▤</span>
            My Applications
            <span className="nav-count">{applications.length}</span>
          </button>

          <button
            className={
              activePage === "Profile"
                ? "nav-item active"
                : "nav-item"
            }
            onClick={() => {
              setActivePage("Profile");
              setMessage("");
            }}
          >
            <span className="nav-icon">◎</span>
            My Profile
          </button>
        </nav>

        <div className="sidebar-bottom">
          <div className="sidebar-help">
            <div className="help-icon">✦</div>
            <strong>Stay organized!</strong>
            <p>Keep your internship journey on track.</p>
          </div>

          <button
            className="nav-item logout-button"
            onClick={logout}
          >
            <span className="nav-icon">↪</span>
            Logout
          </button>
        </div>
      </aside>

      {/* Main content */}
      <main className="main-content">

        <header className="topbar">
          <div>
            <span className="breadcrumb">
              Workspace / {activePage}
            </span>

            <h1>{activePage}</h1>
          </div>

          <div className="topbar-user">
            <div className="user-avatar">
              {(user?.name || "S").charAt(0).toUpperCase()}
            </div>

            <div className="topbar-user-details">
              <strong>{user?.name || "Student"}</strong>
              <span>Student Account</span>
            </div>
          </div>
        </header>

        {message && (
          <div className="dashboard-message">
            <span>{message}</span>

            <button onClick={() => setMessage("")}>
              ×
            </button>
          </div>
        )}

        {/* Dashboard */}
        {activePage === "Dashboard" && (
          <>
            <section className="welcome-banner">
              <div>
                <span className="welcome-tag">
                  YOUR CAREER JOURNEY
                </span>

                <h2>Welcome back, {firstName}! 👋</h2>

                <p>
                  Here's an overview of your internship application progress.
                </p>

                <button
                  onClick={openAddModal}
                  className="banner-button"
                >
                  + Add New Application
                </button>
              </div>

              <div className="welcome-art">✦</div>
            </section>

            <section className="section-heading">
              <div>
                <h2>Application Overview</h2>
                <p>Track your progress at a glance.</p>
              </div>
            </section>

            <section className="stats-grid">
              <StatCard
                title="Total Applications"
                value={applications.length}
                description="All your applications"
                icon="▤"
                type="total"
              />

              <StatCard
                title="Applied"
                value={count("Applied")}
                description="Applications submitted"
                icon="➤"
                type="applied"
              />

              <StatCard
                title="Interviews"
                value={count("Interview")}
                description="Interview opportunities"
                icon="▣"
                type="interview"
              />

              <StatCard
                title="Selected"
                value={count("Selected")}
                description="Successful applications"
                icon="✓"
                type="selected"
              />
            </section>

            <section className="content-card">
              <div className="card-heading">
                <div>
                  <h2>Recent Applications</h2>
                  <p>Your latest internship applications.</p>
                </div>

                <button
                  className="text-button"
                  onClick={() => setActivePage("My Applications")}
                >
                  View all →
                </button>
              </div>

              <ApplicationTable
                items={[...applications].slice(-5).reverse()}
                onEdit={editApplication}
                onDelete={deleteApplication}
              />
            </section>
          </>
        )}

        {/* My Applications */}
        {activePage === "My Applications" && (
          <section className="content-card applications-page">
            <div className="card-heading">
              <div>
                <h2>All Applications</h2>
                <p>Manage and update your internship applications.</p>
              </div>

              <button
                className="primary-button"
                onClick={openAddModal}
              >
                + Add Application
              </button>
            </div>

            <div className="filter-bar">
              <input
                type="search"
                placeholder="⌕ Search company, role or location..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />

              <select
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
              >
                <option>All</option>
                <option>Applied</option>
                <option>Interview</option>
                <option>Selected</option>
                <option>Rejected</option>
              </select>
            </div>

            <ApplicationTable
              items={filtered}
              onEdit={editApplication}
              onDelete={deleteApplication}
            />
          </section>
        )}

        {/* Profile */}
        {activePage === "Profile" && (
          <section className="content-card profile-card">
            <div className="profile-heading">
              <div className="profile-avatar">
                {(user?.name || "S").charAt(0).toUpperCase()}
              </div>

              <div>
                <h2>{user?.name || "Student"}</h2>
                <p>InternTrack Student Account</p>
              </div>
            </div>

            <div className="profile-details">
              <div>
                <span>Full Name</span>
                <strong>{user?.name || "Not available"}</strong>
              </div>

              <div>
                <span>Email Address</span>
                <strong>{user?.email || "Not available"}</strong>
              </div>

              <div>
                <span>Total Applications</span>
                <strong>{applications.length}</strong>
              </div>

              <div>
                <span>Account Type</span>
                <strong>Student</strong>
              </div>
            </div>
          </section>
        )}

        <footer className="dashboard-footer">
          © 2026 InternTrack
          <span>Built to organize your career journey.</span>
        </footer>
      </main>

      {/* Add/Edit Application Modal */}
      {showModal && (
        <div
          className="modal-overlay"
          onClick={closeModal}
        >
          <div
            className="application-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="modal-heading">
              <div>
                <h2>
                  {editingId
                    ? "Edit Application"
                    : "Add New Application"}
                </h2>

                <p>
                  Enter the details of your internship opportunity.
                </p>
              </div>

              <button
                type="button"
                className="modal-close"
                onClick={closeModal}
              >
                ×
              </button>
            </div>

            <form
              onSubmit={handleSubmit}
              className="modal-form"
            >
              <label>
                Company Name

                <input
                  placeholder="e.g. Google"
                  value={company}
                  onChange={(e) => setCompany(e.target.value)}
                  required
                />
              </label>

              <label>
                Internship / Job Role

                <input
                  placeholder="e.g. Python Developer Intern"
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  required
                />
              </label>

              <label>
                Location

                <input
                  type="text"
                  placeholder="e.g. Bengaluru, Karnataka"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                />
              </label>

              <label>
                Application Status

                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value)}
                >
                  <option>Applied</option>
                  <option>Interview</option>
                  <option>Selected</option>
                  <option>Rejected</option>
                </select>
              </label>

              {message && (
                <p className="message">{message}</p>
              )}

              <div className="modal-actions">
                <button
                  type="button"
                  className="secondary-button"
                  onClick={closeModal}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="primary-button"
                  disabled={loading}
                >
                  {loading
                    ? "Saving..."
                    : editingId
                      ? "Save Changes"
                      : "Add Application"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

// Dashboard statistic card
function StatCard({ title, value, description, icon, type }) {
  return (
    <div className={`stat-card stat-${type}`}>
      <div className="stat-top">
        <span>{title}</span>
        <span className="stat-icon">{icon}</span>
      </div>

      <h3>{value}</h3>
      <p>{description}</p>
    </div>
  );
}

// Application table
function ApplicationTable({ items, onEdit, onDelete }) {
  if (!items.length) {
    return (
      <div className="empty-state">
        <div className="empty-icon">▤</div>
        <h3>No applications found</h3>
        <p>Add an application or change your search and filter.</p>
      </div>
    );
  }

  return (
    <div className="table-wrapper">
      <table className="applications-table">
        <thead>
          <tr>
            <th>COMPANY</th>
            <th>POSITION</th>
            <th>LOCATION</th>
            <th>STATUS</th>
            <th>DATE</th>
            <th>ACTIONS</th>
          </tr>
        </thead>

        <tbody>
          {items.map((item) => (
            <tr key={item.id}>
              <td>
                <div className="company-cell">
                  <div className="company-avatar">
                    {(item.company || "?").charAt(0).toUpperCase()}
                  </div>

                  <strong>{item.company || "Unknown company"}</strong>
                </div>
              </td>

              <td>{item.role || "Not specified"}</td>
              <td>{item.location || "—"}</td>

              <td>
                <span
                  className={`status-badge ${(item.status || "").toLowerCase()}`}
                >
                  <span className="status-dot"></span>
                  {item.status}
                </span>
              </td>

              <td>{item.date || "—"}</td>

              <td>
                <div className="table-actions">
                  <button
                    className="icon-action edit-action"
                    title="Edit"
                    onClick={() => onEdit(item)}
                  >
                    ✎
                  </button>

                  <button
                    className="icon-action delete-action"
                    title="Delete"
                    onClick={() => onDelete(item.id)}
                  >
                    ⌫
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default App;
