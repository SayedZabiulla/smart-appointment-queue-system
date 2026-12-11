
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const Home = () => {
  const { user } = useAuth();

  return (
    <div className="home-page">
      <section className="hero">
        <div className="hero-content">
          <span className="eyebrow">
            SMART APPOINTMENT MANAGEMENT
          </span>

          <h1>
            Skip the Wait.
            <br />
            <span>Book Smarter.</span>
          </h1>

          <p>
            Book your appointments online, receive your
            queue number, and track your waiting position
            without standing in long queues.
          </p>

          <div className="hero-actions">
            <Link
              to={user ? "/dashboard" : "/register"}
              className="btn btn-primary btn-large"
            >
              {user ? "Go to Dashboard" : "Book an Appointment"}
            </Link>

            <a href="#features" className="btn btn-outline btn-large">
              Explore Features
            </a>
          </div>
        </div>

        <div className="hero-visual">
          <div className="queue-card">
            <div className="queue-card-top">
              <span>YOUR QUEUE STATUS</span>
              <span className="live-dot">LIVE</span>
            </div>

            <div className="queue-number">A-024</div>

            <p>Your queue number</p>

            <div className="queue-divider"></div>

            <div className="queue-stats">
              <div>
                <strong>04</strong>
                <span>People ahead</span>
              </div>

              <div>
                <strong>12 min</strong>
                <span>Estimated wait</span>
              </div>
            </div>

            <div className="queue-status">
              <span className="status-dot"></span>
              Queue demonstration
            </div>
          </div>
        </div>
      </section>

      <section id="features" className="features section">
        <div className="section-heading">
          <span className="eyebrow">OUR FEATURES</span>
          <h2>Everything in One Place</h2>
          <p>Simple appointment and queue management.</p>
        </div>

        <div className="feature-grid">
          <article className="feature-card">
            <div className="feature-icon">📅</div>
            <h3>Online Booking</h3>
            <p>
              Book appointments by choosing your preferred
              service, date and time.
            </p>
          </article>

          <article className="feature-card">
            <div className="feature-icon">🎫</div>
            <h3>Queue Numbers</h3>
            <p>
              Receive a queue number when your appointment
              is confirmed.
            </p>
          </article>

          <article className="feature-card">
            <div className="feature-icon">⏱️</div>
            <h3>Queue Tracking</h3>
            <p>
              Track your queue position and current
              appointment status.
            </p>
          </article>

          <article className="feature-card">
            <div className="feature-icon">📊</div>
            <h3>Admin Management</h3>
            <p>
              Manage customers, services, appointments
              and queues from one dashboard.
            </p>
          </article>
        </div>
      </section>

      <section className="cta-section">
        <h2>Ready to save your time?</h2>
        <p>Start booking your appointments online today.</p>

        <Link
          to={user ? "/dashboard" : "/register"}
          className="btn btn-primary btn-large"
        >
          Get Started
        </Link>
      </section>
    </div>
  );
};

export default Home;