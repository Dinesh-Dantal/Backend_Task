import { useEffect, useState } from "react";

const BASE = import.meta.env.VITE_BASE; 

function App() {
  const [token, setToken] = useState(localStorage.getItem("token") || "");
  const [msg, setMsg] = useState("");
  const [registerData, setRegisterData] = useState({ name: "", email: "", password: "" });
  const [loginData, setLoginData] = useState({ email: "", password: "" });
  const [tasks, setTasks] = useState([]);
  const [title, setTitle] = useState("");

  // Fetch tasks after login
  useEffect(() => {
    if (!token) return;
    fetch(`${BASE}/tasks`, { headers: { Authorization: `Bearer ${token}` } })
      .then(res => res.json())
      .then(setTasks)
      .catch(() => setMsg("Failed to load tasks"));
  }, [token]);

  // Register user
  const handleRegister = async (e) => {
    e.preventDefault();
    setMsg("Registering...");
    const res = await fetch(`${BASE}/auth/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(registerData),
    });
    const data = await res.json();
    setMsg(data.message || "Registered successfully!");
  };

  // Login user
  const handleLogin = async (e) => {
    e.preventDefault();
    setMsg("Logging in...");
    const res = await fetch(`${BASE}/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(loginData),
    });
    const data = await res.json();
    if (data.token) {
      localStorage.setItem("token", data.token);
      setToken(data.token);
      setMsg("Login successful!");
    } else {
      setMsg(data.message || "Invalid credentials");
    }
  };

  // Add a new task
  const addTask = async () => {
    if (!title.trim()) return alert("Enter a task!");
    await fetch(`${BASE}/tasks`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      body: JSON.stringify({ title }),
    });
    setTitle("");
    const res = await fetch(`${BASE}/tasks`, { headers: { Authorization: `Bearer ${token}` } });
    setTasks(await res.json());
  };

  // Delete a task
  const deleteTask = async (id) => {
    await fetch(`${BASE}/tasks/${id}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${token}` },
    });
    setTasks(tasks.filter(t => t._id !== id));
  };

  // Logout
  const logout = () => {
    localStorage.removeItem("token");
    setToken("");
  };

  return (
    <div style={styles.page}>
      <div style={styles.card}>
        <h2 style={styles.title}>Smart Task Manager</h2>
        <p style={styles.message}>{msg}</p>

        {!token ? (
          <>
            <h3 style={styles.sectionTitle}>Create Account</h3>
            <form onSubmit={handleRegister} style={styles.form}>
              <input
                placeholder="Full Name"
                onChange={e => setRegisterData({ ...registerData, name: e.target.value })}
                style={styles.input}
              />
              <input
                placeholder="Email"
                onChange={e => setRegisterData({ ...registerData, email: e.target.value })}
                style={styles.input}
              />
              <input
                type="password"
                placeholder="Password"
                onChange={e => setRegisterData({ ...registerData, password: e.target.value })}
                style={styles.input}
              />
              <button type="submit" style={styles.primaryButton}>Register</button>
            </form>

            <hr style={styles.divider} />

            <h3 style={styles.sectionTitle}>Login</h3>
            <form onSubmit={handleLogin} style={styles.form}>
              <input
                placeholder="Email"
                onChange={e => setLoginData({ ...loginData, email: e.target.value })}
                style={styles.input}
              />
              <input
                type="password"
                placeholder="Password"
                onChange={e => setLoginData({ ...loginData, password: e.target.value })}
                style={styles.input}
              />
              <button type="submit" style={{ ...styles.primaryButton, background: "#28a745" }}>
                Login
              </button>
            </form>
          </>
        ) : (
          <>
            <div style={{ display: "flex", gap: 8, marginBottom: 10 }}>
              <input
                placeholder="Enter new task..."
                value={title}
                onChange={e => setTitle(e.target.value)}
                style={styles.input}
              />
              <button onClick={addTask} style={styles.primaryButton}>Add</button>
            </div>

            <ul style={styles.taskList}>
              {tasks.map(t => (
                <li key={t._id} style={styles.taskItem}>
                  <span>{t.title}</span>
                  <button onClick={() => deleteTask(t._id)} style={styles.deleteBtn}>Delete</button>
                </li>
              ))}
            </ul>

            <button onClick={logout} style={styles.logoutBtn}>Logout</button>
          </>
        )}
      </div>
    </div>
  );
}

const styles = {
  page: {
    height: "100vh",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    background: "linear-gradient(135deg, #6b73ff, #000dff)",
    fontFamily: "Poppins, sans-serif",
  },
  card: {
    width: 380,
    background: "#fff",
    borderRadius: 15,
    padding: 25,
    boxShadow: "0 10px 25px rgba(0,0,0,0.15)",
    textAlign: "center",
  },
  title: {
    fontSize: 22,
    fontWeight: 600,
    marginBottom: 10,
    color: "#333",
  },
  message: {
    minHeight: 24,
    color: "crimson",
    fontSize: 14,
  },
  form: {
    display: "flex",
    flexDirection: "column",
    gap: 10,
  },
  input: {
  width: "100%",          
  padding: "10px 14px", 
  borderRadius: 8,
  border: "1px solid #ddd",
  outline: "none",
  fontSize: 14,
  boxSizing: "border-box",
},

  primaryButton: {
    padding: 10,
    background: "#007bff",
    border: "none",
    borderRadius: 8,
    color: "white",
    cursor: "pointer",
    fontWeight: 500,
    transition: "0.3s",
  },
  taskList: {
    listStyle: "none",
    padding: 0,
    textAlign: "left",
    marginTop: 10,
  },
  taskItem: {
    background: "#f8f9fa",
    marginBottom: 8,
    borderRadius: 8,
    padding: "8px 12px",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
  },
  deleteBtn: {
  background: "red",
  color: "#fff",
  border: "none",
  cursor: "pointer",
  fontSize: 16,
  borderRadius: 6, 
  padding: "4px 8px", 
  transition: "0.2s ease",
},

  logoutBtn: {
    width: "100%",
    marginTop: 15,
    background: "#6c757d",
    color: "#fff",
    border: "none",
    borderRadius: 8,
    padding: 10,
    cursor: "pointer",
  },
  divider: {
    margin: "20px 0",
    border: "none",
    borderBottom: "1px solid #eee",
  },
  sectionTitle: {
    color: "#444",
    marginBottom: 5,
    fontSize: 18,
  },
};

export default App;
