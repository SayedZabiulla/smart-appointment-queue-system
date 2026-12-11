
import { useCallback, useEffect, useState } from "react";
import api from "../services/api";


const today = () => {
  const date = new Date();
  const offset = date.getTimezoneOffset();
  return new Date(date.getTime() - offset * 60000)
    .toISOString()
    .slice(0, 10);
};

const CustomerDashboard = () => {
  const [services, setServices] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [queues, setQueues] = useState([]);

  const [form, setForm] = useState({
    service: "",
    appointmentDate: "",
    timeSlot: "",
    notes: "",
  });

  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [booking, setBooking] = useState(false);

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const [serviceRes, appointmentRes, queueRes] =
        await Promise.all([
          api.get("/services"),
          api.get("/appointments/my"),
          api.get("/queue/my"),
        ]);

      setServices(serviceRes.data.services);
      setAppointments(appointmentRes.data.appointments);
      setQueues(queueRes.data.queues);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to load dashboard."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  useEffect(() => {
  const interval = setInterval(() => {
    loadDashboard();
  }, 10000);

  return () => clearInterval(interval);
  }, [loadDashboard]);

  const handleBooking = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");
    setBooking(true);

    try {
      await api.post("/appointments", form);

      setMessage("Appointment booked successfully!");
      setForm({
        service: "",
        appointmentDate: "",
        timeSlot: "",
        notes: "",
      });

      await loadDashboard();
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to book appointment."
      );
    } finally {
      setBooking(false);
    }
  };

  const handleCancel = async (id) => {
    if (!window.confirm("Cancel this appointment?")) return;

    setError("");
    setMessage("");

    try {
      await api.patch(`/appointments/${id}/cancel`);
      setMessage("Appointment cancelled successfully.");
      await loadDashboard();
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to cancel appointment."
      );
    }
  };

  if (loading) {
    return <div className="page-container">Loading dashboard...</div>;
  }

  return (
    <div className="page-container">
      <div className="dashboard-heading">
        <div>
          <span className="eyebrow">CUSTOMER PORTAL</span>
          <h1>My Dashboard</h1>
          <p className="muted">
            Book appointments and monitor your queue.
          </p>
        </div>

        <button
          className="btn btn-outline"
          onClick={loadDashboard}
        >
          Refresh
        </button>
      </div>

      {error && <div className="alert error">{error}</div>}
      {message && <div className="alert success">{message}</div>}

      <div className="stats-grid">
        <div className="stat-card">
          <span>Total Appointments</span>
          <strong>{appointments.length}</strong>
        </div>

        <div className="stat-card">
          <span>Pending</span>
          <strong>
            {appointments.filter(a => a.status === "pending").length}
          </strong>
        </div>

        <div className="stat-card">
          <span>Confirmed</span>
          <strong>
            {appointments.filter(a => a.status === "confirmed").length}
          </strong>
        </div>

        <div className="stat-card">
          <span>Queue Entries</span>
          <strong>{queues.length}</strong>
        </div>
      </div>

      <div className="content-grid">
        <section className="panel">
          <h2>Book an Appointment</h2>

          <form onSubmit={handleBooking}>
            <label>Select Service</label>

            <select
              value={form.service}
              onChange={e =>
                setForm({ ...form, service: e.target.value })
              }
              required
            >
              <option value="">Choose a service</option>

              {services.map(service => (
                <option key={service._id} value={service._id}>
                  {service.name} ({service.duration} minutes)
                </option>
              ))}
            </select>

            <label>Appointment Date</label>

            <input
              type="date"
              min={today()}
              value={form.appointmentDate}
              onChange={e =>
                setForm({
                  ...form,
                  appointmentDate: e.target.value,
                })
              }
              required
            />

            <label>Appointment Time</label>

            <input
              type="time"
              value={form.timeSlot}
              onChange={e =>
                setForm({ ...form, timeSlot: e.target.value })
              }
              required
            />

            <label>Additional Notes</label>

            <textarea
              value={form.notes}
              onChange={e =>
                setForm({ ...form, notes: e.target.value })
              }
              placeholder="Optional information"
              maxLength={500}
              rows={3}
            />

            <button
              className="btn btn-primary full-width"
              disabled={booking || services.length === 0}
            >
              {booking ? "Booking..." : "Book Appointment"}
            </button>
          </form>
        </section>

        <section className="panel">
          <h2>My Queue Status</h2>

          {queues.length === 0 ? (
            <p className="empty-state">
              No queue entries yet. Your queue number
              appears after appointment confirmation.
            </p>
          ) : (
            <div className="queue-list">
              {queues.map(queue => (
                <div className="queue-item" key={queue._id}>
                  <div>
                    <strong>
                      Queue #{queue.queueNumber}
                    </strong>
                    <p>{queue.service?.name}</p>
                    <span className={`status ${queue.status}`}>
                      {queue.status}
                    </span>
                  </div>

                  <div className="queue-position">
                    {queue.status === "waiting"
                      ? `Position ${queue.position}`
                      : queue.status}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      <section className="panel table-panel">
        <h2>My Appointments</h2>

        {appointments.length === 0 ? (
          <p className="empty-state">
            You haven't booked any appointments yet.
          </p>
        ) : (
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Service</th>
                  <th>Date</th>
                  <th>Time</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>

              <tbody>
                {appointments.map(appointment => (
                  <tr key={appointment._id}>
                    <td>{appointment.service?.name}</td>

                    <td>
                      {new Date(
                        appointment.appointmentDate
                      ).toLocaleDateString()}
                    </td>

                    <td>{appointment.timeSlot}</td>

                    <td>
                      <span className={`status ${appointment.status}`}>
                        {appointment.status}
                      </span>
                    </td>

                    <td>
                      {appointment.status === "pending" && (
                        <button
                          className="btn btn-danger btn-small"
                          onClick={() =>
                            handleCancel(appointment._id)
                          }
                        >
                          Cancel
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
};

export default CustomerDashboard;