import { FormEvent, useEffect, useState } from "react";

interface Student {
  id: number;
  name: string;
  email: string;
  age: number;
}

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:8000";

function App() {
  const [students, setStudents] = useState<Student[]>([]);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [age, setAge] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  async function fetchStudents() {
    setLoading(true);
    setError("");
    try {
      const response = await fetch(`${API_BASE_URL}/students`);
      if (!response.ok) {
        throw new Error("Failed to load students.");
      }
      const data: Student[] = await response.json();
      setStudents(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load students.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchStudents();
  }, []);

  async function handleAddStudent(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    const parsedAge = Number(age);
    if (!name.trim() || !email.trim() || !Number.isInteger(parsedAge) || parsedAge < 1) {
      setError("Please enter a valid name, email, and age.");
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch(`${API_BASE_URL}/students`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          age: parsedAge,
        }),
      });

      if (!response.ok) {
        const body = await response.json().catch(() => null);
        throw new Error(body?.detail || "Failed to add student.");
      }

      const created: Student = await response.json();
      setStudents((prev) => [...prev, created]);
      setName("");
      setEmail("");
      setAge("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to add student.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDeleteStudent(id: number) {
    setError("");
    try {
      const response = await fetch(`${API_BASE_URL}/students/${id}`, {
        method: "DELETE",
      });
      if (!response.ok) {
        const body = await response.json().catch(() => null);
        throw new Error(body?.detail || "Failed to delete student.");
      }
      setStudents((prev) => prev.filter((student) => student.id !== id));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete student.");
    }
  }

  return (
    <main className="container">
      <header className="page-header">
        <h1>Student Management</h1>
        <p className="subtitle">Add, view, and remove student records</p>
      </header>

      {error && (
        <div className="error-banner" role="alert">
          {error}
        </div>
      )}

      <section className="card">
        <h2>Add Student</h2>
        <form onSubmit={handleAddStudent} className="student-form">
          <div className="field">
            <label htmlFor="student-name">Name</label>
            <input
              id="student-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Aarav Kumar"
              required
            />
          </div>

          <div className="field">
            <label htmlFor="student-email">Email</label>
            <input
              id="student-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="aarav@example.com"
              required
            />
          </div>

          <div className="field">
            <label htmlFor="student-age">Age</label>
            <input
              id="student-age"
              type="number"
              min={1}
              max={120}
              value={age}
              onChange={(e) => setAge(e.target.value)}
              placeholder="21"
              required
            />
          </div>

          <button type="submit" className="primary-btn" disabled={submitting}>
            {submitting ? "Adding..." : "Add Student"}
          </button>
        </form>
      </section>

      <section className="card">
        <div className="section-header">
          <h2>Students</h2>
          <span className="count-badge">{students.length} total</span>
        </div>
        {loading ? (
          <p className="status-text">Loading students...</p>
        ) : students.length === 0 ? (
          <p className="status-text">No students found.</p>
        ) : (
          <div className="table-wrapper">
            <table className="student-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Age</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {students.map((student) => (
                  <tr key={student.id}>
                    <td>{student.name}</td>
                    <td>{student.email}</td>
                    <td>{student.age}</td>
                    <td>
                      <button
                        type="button"
                        className="delete-btn"
                        onClick={() => handleDeleteStudent(student.id)}
                        aria-label={`Delete ${student.name}`}
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </main>
  );
}

export default App;
