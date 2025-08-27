import React, { useEffect, useMemo, useState } from "react";
import "./App.css"; // Importamos nuestro CSS

export default function App() {
  const DB_URL = import.meta.env.VITE_DB_URL?.replace(/\/$/, "");

  const [form, setForm] = useState({
    patientName: "",
    patientId: "",
    phone: "",
    date: "",
    time: "",
    reason: "",
  });

  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [appointments, setAppointments] = useState([]);
  const [filter, setFilter] = useState("");

  const filtered = useMemo(() => {
    if (!filter.trim()) return appointments;
    const q = filter.toLowerCase();
    return appointments.filter((a) =>
      [a.patientName, a.patientId, a.phone, a.reason]
        .filter(Boolean)
        .some((v) => String(v).toLowerCase().includes(q))
    );
  }, [appointments, filter]);

  useEffect(() => {
    if (!DB_URL) return;
    fetchAppointments();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [DB_URL]);

  async function fetchAppointments() {
    try {
      setLoading(true);
      const res = await fetch(`${DB_URL}/appointments.json`);
      if (!res.ok) throw new Error("Error al obtener citas");
      const data = await res.json();
      const list = Object.entries(data || {}).map(([id, v]) => ({ id, ...v }));
      list.sort((a, b) => (a.whenTs || 0) - (b.whenTs || 0));
      setAppointments(list);
    } catch (e) {
      console.error(e);
      alert("No se pudieron cargar las citas. Revisa tu VITE_DB_URL.");
    } finally {
      setLoading(false);
    }
  }

  function validate(values) {
    const errs = {};
    if (!values.patientName.trim()) errs.patientName = "Obligatorio";
    if (!values.patientId.trim()) errs.patientId = "Obligatorio";
    if (!values.phone.trim()) errs.phone = "Obligatorio";
    if (!values.date) errs.date = "Obligatorio";
    if (!values.time) errs.time = "Obligatorio";
    return errs;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const errs = validate(form);
    setErrors(errs);
    if (Object.keys(errs).length) return;

    const whenIso = `${form.date}T${form.time}:00`;
    const whenTs = new Date(whenIso).getTime();

    const payload = {
      ...form,
      whenIso,
      whenTs,
      createdAt: Date.now(),
      status: "programada",
    };

    try {
      setSubmitting(true);
      const res = await fetch(`${DB_URL}/appointments.json`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error("Error al crear cita");
      setForm({ patientName: "", patientId: "", phone: "", date: "", time: "", reason: "" });
      await fetchAppointments();
    } catch (e) {
      console.error(e);
      alert("No se pudo crear la cita. Verifica tu base de datos y reglas.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete(id) {
    if (!confirm("¿Eliminar esta cita?")) return;
    try {
      await fetch(`${DB_URL}/appointments/${id}.json`, { method: "DELETE" });
      setAppointments((prev) => prev.filter((a) => a.id !== id));
    } catch (e) {
      console.error(e);
      alert("No se pudo eliminar");
    }
  }

  return (
    <div className="app-container">
      <div className="content">
        <header className="app-header">
          <h1>Citas Médicas</h1>
          <small>Backend: Firebase Realtime Database (REST)</small>
        </header>

        {!DB_URL && (
          <div className="error-box">
            <p><strong>Falta configurar VITE_DB_URL</strong></p>
            <p>Crea un archivo <code>.env</code> con la variable VITE_DB_URL apuntando a tu Realtime Database.</p>
          </div>
        )}

        <div className="main-grid">
          {/* Formulario */}
          <form onSubmit={handleSubmit} className="form-card">
            <h2>Nueva cita</h2>

            <Field label="Nombre del paciente" error={errors.patientName}>
              <input
                value={form.patientName}
                onChange={(e) => setForm({ ...form, patientName: e.target.value })}
                placeholder="Ej. Ana Pérez"
              />
            </Field>

            <Field label="Documento / ID" error={errors.patientId}>
              <input
                value={form.patientId}
                onChange={(e) => setForm({ ...form, patientId: e.target.value })}
                placeholder="DUI / Pasaporte"
              />
            </Field>

            <Field label="Teléfono" error={errors.phone}>
              <input
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                placeholder="7777-7777"
              />
            </Field>

            <div className="grid-2">
              <Field label="Fecha" error={errors.date}>
                <input
                  type="date"
                  value={form.date}
                  onChange={(e) => setForm({ ...form, date: e.target.value })}
                />
              </Field>
              <Field label="Hora" error={errors.time}>
                <input
                  type="time"
                  value={form.time}
                  onChange={(e) => setForm({ ...form, time: e.target.value })}
                />
              </Field>
            </div>

            <Field label="Motivo (opcional)">
              <textarea
                value={form.reason}
                onChange={(e) => setForm({ ...form, reason: e.target.value })}
                placeholder="Chequeo general, consulta, etc."
              />
            </Field>

            <button type="submit" disabled={!DB_URL || submitting}>
              {submitting ? "Guardando…" : "Guardar cita"}
            </button>
          </form>

          {/* Listado */}
          <div className="list-card">
            <h2>Citas programadas</h2>
            <input
              className="search-input"
              placeholder="Buscar por nombre, DUI, teléfono o motivo"
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
            />

            {loading ? (
              <p>Cargando…</p>
            ) : filtered.length === 0 ? (
              <p>No hay citas aún</p>
            ) : (
              <ul className="appointments-list">
                {filtered.map((a) => (
                  <li key={a.id} className="appointment-item">
                    <div>
                      <strong>{a.patientName}</strong> ({a.patientId})<br />
                      <small>Tel: {a.phone}</small>
                    </div>
                    <div>
                      <small>{a.whenIso ? new Date(a.whenIso).toLocaleString() : "—"}</small><br />
                      {a.reason && <em>{a.reason}</em>}
                    </div>
                    <button onClick={() => handleDelete(a.id)} className="delete-btn">Eliminar</button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function Field({ label, error, children }) {
  return (
    <label className="field">
      <span>{label} {error && <em className="error">· {error}</em>}</span>
      {children}
    </label>
  );
}

