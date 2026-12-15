import { useState } from "react";
import { CalendarPlus, Stethoscope } from "lucide-react";

const SERVICE_TYPES = [
  "General Nursing Care",
  "Vitals & Health Checkup",
  "Post-Surgery Care",
  "Physiotherapy Support",
  "24/7 Elder Caregiver",
];

const TIME_SLOTS = [
  "08:00 AM - 10:00 AM",
  "10:00 AM - 12:00 PM",
  "02:00 PM - 04:00 PM",
  "05:00 PM - 07:00 PM",
];

export default function NurseBookingSection({
  user,
  bookings,
  onCreateBooking,
  onCancelBooking,
}) {
  const [form, setForm] = useState({
    serviceType: SERVICE_TYPES[0],
    scheduledDate: new Date().toISOString().split("T")[0],
    timeSlot: TIME_SLOTS[0],
    address: "",
    contactNumber: user?.mobileNumber || "",
    notes: "",
  });
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await onCreateBooking(form);
      setForm((prev) => ({ ...prev, address: "", notes: "" }));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section id="nurse-booking" className="panel">
      <div className="panel-header">
        <div>
          <h2 className="panel-title">Book a Home Nurse</h2>
          <p className="panel-subtitle">
            Schedule a certified nurse visit directly to your home.
          </p>
        </div>
      </div>

      <form className="stack-form" onSubmit={handleSubmit}>
        <div className="form-row">
          <label className="field">
            <span>Care Service</span>
            <select
              value={form.serviceType}
              onChange={(e) => setForm({ ...form, serviceType: e.target.value })}
            >
              {SERVICE_TYPES.map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </select>
          </label>

          <label className="field">
            <span>Preferred Date</span>
            <input
              type="date"
              value={form.scheduledDate}
              onChange={(e) => setForm({ ...form, scheduledDate: e.target.value })}
              required
            />
          </label>
        </div>

        <div className="form-row">
          <label className="field">
            <span>Time Slot</span>
            <select
              value={form.timeSlot}
              onChange={(e) => setForm({ ...form, timeSlot: e.target.value })}
            >
              {TIME_SLOTS.map((slot) => (
                <option key={slot} value={slot}>
                  {slot}
                </option>
              ))}
            </select>
          </label>

          <label className="field">
            <span>Contact Number</span>
            <input
              type="tel"
              value={form.contactNumber}
              onChange={(e) => setForm({ ...form, contactNumber: e.target.value })}
              placeholder="Mobile number"
              required
            />
          </label>
        </div>

        <label className="field">
          <span>Home Address</span>
          <input
            type="text"
            value={form.address}
            onChange={(e) => setForm({ ...form, address: e.target.value })}
            placeholder="House no., street, landmark"
            required
          />
        </label>

        <label className="field">
          <span>Special Instructions (Optional)</span>
          <input
            type="text"
            value={form.notes}
            onChange={(e) => setForm({ ...form, notes: e.target.value })}
            placeholder="e.g. Ring doorbell twice, bring BP monitor"
          />
        </label>

        <button type="submit" className="btn btn-primary btn-lg" disabled={submitting}>
          <CalendarPlus size={20} />
          {submitting ? "Booking Nurse..." : "Confirm Nurse Visit"}
        </button>
      </form>

      {bookings.length > 0 && (
        <div className="list-block">
          <h3 className="list-heading">Your Scheduled Visits</h3>
          <ul className="item-list">
            {bookings.map((booking) => (
              <li key={booking._id} className="item-row">
                <div>
                  <div className="item-title-row">
                    <Stethoscope size={18} />
                    <strong>{booking.serviceType}</strong>
                  </div>
                  <div className="item-meta">
                    {new Date(booking.scheduledDate).toLocaleDateString()} • {booking.timeSlot} •{" "}
                    {booking.address}
                  </div>
                </div>
                <div className="inline-actions">
                  <span
                    className={`status-pill ${
                      booking.status === "CANCELLED"
                        ? "pill-neutral"
                        : booking.status === "COMPLETED"
                        ? "pill-green"
                        : "pill-amber"
                    }`}
                  >
                    {booking.status}
                  </span>
                  {(booking.status === "PENDING" || booking.status === "CONFIRMED") && (
                    <button
                      type="button"
                      className="btn btn-outline btn-sm"
                      onClick={() => onCancelBooking(booking._id)}
                    >
                      Cancel
                    </button>
                  )}
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}
