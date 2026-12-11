
import { useCallback, useEffect, useState } from "react";
import api from "../services/api";

const localDate = () => {
  const date = new Date();
  const offset = date.getTimezoneOffset();
  return new Date(date.getTime() - offset * 60000)
    .toISOString()
    .slice(0, 10);
};

const AdminDashboard = () => {
  const [services, setServices] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [queues, setQueues] = useState([]);

  const [selectedService, setSelectedService] = useState("");
  const [queueDate, setQueueDate] = useState(localDate());

  const [serviceForm, setServiceForm] = useState({
    name: "",
    description: "",
    duration: 30,
  });

  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const [serviceRes, appointmentRes] =
        await Promise.all([
          api.get("/services"),
          api.get("/appointments"),
        ]);

      setServices(serviceRes.data.services);
      setAppointments(appointmentRes.data.appointments);

      const availableServices = serviceRes.data.services;

      if (
        availableServices.length > 0 &&
        !availableServices.some(s => s._id === selectedService)
      ) {
        setSelectedService(availableServices[0]._id);
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to load admin dashboard."
      );
    } finally {
      setLoading(false);
    }
  }, [selectedService]);

  const loadQueue = useCallback(async () => {
    if (!selectedService || !queueDate) {
      setQueues([]);
      return;
    }

    try {
      const response = await api.get("/queue/current", {
        params: {
          service: selectedService,
          queueDate,
        },
      });

      setQueues(response.data.queues);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to load queue."
      );
    }
  }, [selectedService, queueDate]);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  useEffect(() => {
    loadQueue();
  }, [loadQueue]);

  const createService = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError("");
    setMessage("");

    try {
      await api.post("/services", {
        ...serviceForm,
        duration: Number(serviceForm.duration),
      });

      setServiceForm({
        name: "",
        description: "",
        duration: 30,
      });

      setMessage("Service created successfully.");
      await loadDashboard();
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to create service."
      );
    } finally {
      setSaving(false);
    }
  };

  const updateAppointment = async (id, status) => {
    setError("");
    setMessage("");

    try {
      await api.patch(`/appointments/${id}/status`, {
        status,
      });

      setMessage(
        status === "confirmed"
          ? "Appointment confirmed and queue assigned."
          : "Appointment rejected."
      );

      await loadDashboard();
      await loadQueue();
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to update appointment."
      );
    }
  };

  const deactivateService = async (id) => {
    if (!window.confirm("Deactivate this service?")) return;

    try {
      await api.delete(`/services/${id}`);

      setMessage("Service deactivated.");
      await loadDashboard();
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to deactivate service."
      );
    }
  };

  const callNext = async () => {
    setError("");
    setMessage("");

    try {
      await api.post("/queue/next", {
        service: selectedService,
        queueDate,
      });

      setMessage("Next customer called successfully.");
      await loadQueue();
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to call next customer."
      );
    }
  };

  const updateQueue = async (id, action) => {
    setError("");
    setMessage("");

    try {
      await api.patch(`/queue/${id}/${action}`);

      setMessage(
        action === "complete"
          ? "Appointment completed."
          : "Customer skipped."
      );

      await loadQueue();
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to update queue."
      );
    }
  };

  if (loading) {
    return <div className="page-container">Loading admin dashboard...</div>;
  }

  const pending = appointments.filter(
    a => a.status === "pending"
  ).length;

  const confirmed = appointments.filter(
    a => a.status === "confirmed"
  ).length;

  const completed = appointments.filter(
    a => a.status === "completed"
  ).length;

  return (
    <div className="page-container">
      <div className="dashboard-heading">
        <div>
          <span className="eyebrow">ADMINISTRATION</span>
          <h1>Admin Dashboard</h1>
          <p className="muted">
            Manage services, appointments and customer queues.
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
          <strong>{pending}</strong>
        </div>

        <div className="stat-card">
          <span>Confirmed</span>
          <strong>{confirmed}</strong>
        </div>

        <div className="stat-card">
          <span>Completed</span>
          <strong>{completed}</strong>
        </div>
      </div>

      <section className="panel">
        <h2>Create Appointment Service</h2>

        <form onSubmit={createService} className="service-form">
          <div>
            <label>Service Name</label>
            <input
              value={serviceForm.name}
              onChange={e =>
                setServiceForm({
                  ...serviceForm,
                  name: e.target.value,
                })
              }
              minLength={2}
              maxLength={100}
              placeholder="General Consultation"
              required
            />
          </div>

          <div>
            <label>Duration (minutes)</label>
            <input
              type="number"
              min="5"
              max="480"
              value={serviceForm.duration}
              onChange={e =>
                setServiceForm({
                  ...serviceForm,
                  duration: e.target.value,
                })
              }
              required
            />
          </div>

          <div className="form-full">
            <label>Description</label>
            <textarea
              value={serviceForm.description}
              onChange={e =>
                setServiceForm({
                  ...serviceForm,
                  description: e.target.value,
                })
              }
              maxLength={500}
              rows={2}
            />
          </div>

          <div className="form-full">
            <button
              className="btn btn-primary"
              disabled={saving}
            >
              {saving ? "Creating..." : "Create Service"}
            </button>
          </div>
        </form>
      </section>

      <section className="panel table-panel">
        <h2>Manage Services</h2>

        {services.length === 0 ? (
          <p className="empty-state">No services created yet.</p>
        ) : (
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Service</th>
                  <th>Duration</th>
                  <th>Action</th>
                </tr>
              </thead>

              <tbody>
                {services.map(service => (
                  <tr key={service._id}>
                    <td>{service.name}</td>
                    <td>{service.duration} minutes</td>
                    <td>
                      {service.isActive && (
                        <button
                          className="btn btn-danger btn-small"
                          onClick={() =>
                            deactivateService(service._id)
                          }
                        >
                          Deactivate
                        </button>
                      )}

                      {!service.isActive && "Inactive"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section className="panel table-panel">
        <h2>Manage Appointments</h2>

        {appointments.length === 0 ? (
          <p className="empty-state">
            No appointments available.
          </p>
        ) : (
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Customer</th>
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
                    <td>
                      {appointment.customer?.name || "Unknown"}
                    </td>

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
                      {appointment.status === "pending" ? (
                        <div className="action-group">
                          <button
                            className="btn btn-primary btn-small"
                            onClick={() =>
                              updateAppointment(
                                appointment._id,
                                "confirmed"
                              )
                            }
                          >
                            Confirm
                          </button>

                          <button
                            className="btn btn-danger btn-small"
                            onClick={() =>
                              updateAppointment(
                                appointment._id,
                                "rejected"
                              )
                            }
                          >
                            Reject
                          </button>
                        </div>
                      ) : (
                        "—"
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section className="panel">
        <h2>Queue Management</h2>

        <div className="queue-controls">
          <div>
            <label>Select Service</label>

            <select
              value={selectedService}
              onChange={e => setSelectedService(e.target.value)}
            >
              <option value="">Choose service</option>

              {services.filter(s => s.isActive).map(service => (
                <option key={service._id} value={service._id}>
                  {service.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label>Queue Date</label>

            <input
              type="date"
              value={queueDate}
              onChange={e => setQueueDate(e.target.value)}
            />
          </div>

          <button
            className="btn btn-primary"
            onClick={callNext}
            disabled={!selectedService || !queueDate}
          >
            Call Next Customer
          </button>
        </div>

        <div className="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>Queue No.</th>
                <th>Customer</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>

            <tbody>
              {queues.map(queue => (
                <tr key={queue._id}>
                  <td>#{queue.queueNumber}</td>
                  <td>{queue.customer?.name}</td>

                  <td>
                    <span className={`status ${queue.status}`}>
                      {queue.status}
                    </span>
                  </td>

                  <td>
                    {queue.status === "serving" && (
                      <button
                        className="btn btn-primary btn-small"
                        onClick={() =>
                          updateQueue(queue._id, "complete")
                        }
                      >
                        Complete
                      </button>
                    )}

                    {queue.status === "waiting" && (
                      <button
                        className="btn btn-danger btn-small"
                        onClick={() =>
                          updateQueue(queue._id, "skip")
                        }
                      >
                        Skip
                      </button>
                    )}
                  </td>
                </tr>
              ))}

              {queues.length === 0 && (
                <tr>
                  <td colSpan="4">
                    No customers in this queue.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};

export default AdminDashboard;