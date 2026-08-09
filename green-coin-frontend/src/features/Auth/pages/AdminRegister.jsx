import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import FormGroup from "../components/FormGroup";
import "../style/auth.styles.scss";
import Brand from "../components/Brand";
import useAuth from "../hooks/useAuth";
import { getPublicPanchayats } from "../services/auth.service";

function AdminRegister() {
  const navigate = useNavigate();
  const { loading, handleRegister } = useAuth();
  const [panchayats, setPanchayats] = useState([]);
  const [fetchingPanchayats, setFetchingPanchayats] = useState(true);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    rollNo: "",
    panchayat: "",
  });
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    async function loadPanchayats() {
      try {
        const data = await getPublicPanchayats();
        setPanchayats(data.panchayats || []);
        if (data.panchayats && data.panchayats.length > 0) {
          setFormData((prev) => ({ ...prev, panchayat: data.panchayats[0]._id }));
        }
      } catch (err) {
        console.error("Failed to load Panchayats:", err);
      } finally {
        setFetchingPanchayats(false);
      }
    }
    loadPanchayats();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg("");

    if (!formData.panchayat) {
      setErrorMsg("Please select a Panchayat before registering.");
      return;
    }

    const resUser = await handleRegister(
      formData.name,
      formData.email,
      formData.password,
      formData.rollNo,
      "admin",
      formData.panchayat
    );

    if (resUser) {
      if (resUser.role === "central_admin") navigate("/central");
      else if (resUser.role === "admin") navigate("/");
      else navigate("/users");
    } else {
      setErrorMsg("Registration failed. Please make sure the email or mobile number is not already taken.");
    }
  };

  return (
    <main>
      <Brand />
      <div className="form-container">
        <h2>Panchayat Admin Registration</h2>
        <p style={{ fontSize: '0.85rem', color: '#64748b', marginBottom: '1.5rem', textAlign: 'center' }}>
          Create an administrative account assigned to a specific Panchayat.
        </p>

        {errorMsg && (
          <div style={{ color: "#ef4444", fontSize: "0.85rem", marginBottom: "1rem", textAlign: "center", fontWeight: 500 }}>
            {errorMsg}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          {/* Name */}
          <FormGroup
            label="Name"
            id="name"
            name="name"
            type="text"
            placeholder="Enter full name"
            value={formData.name}
            onChange={handleChange}
            autoComplete="username"
            required={true}
          />

          {/* Email */}
          <FormGroup
            label="Email"
            id="email"
            name="email"
            type="email"
            placeholder="Enter admin email address"
            value={formData.email}
            onChange={handleChange}
            autoComplete="email"
            required={true}
          />

          {/* Mobile Number */}
          <FormGroup
            label="Mobile Number"
            id="rollNo"
            name="rollNo"
            type="text"
            placeholder="Enter mobile number"
            value={formData.rollNo}
            onChange={handleChange}
            autoComplete="off"
            required={true}
          />

          {/* Password */}
          <FormGroup
            label="Password"
            id="password"
            name="password"
            type="password"
            placeholder="Enter password"
            value={formData.password}
            onChange={handleChange}
            autoComplete="new-password"
            required={true}
          />

          {/* Panchayat Selector */}
          <div className="form-group" style={{ marginBottom: "1rem" }}>
            <label htmlFor="panchayat" style={{ display: "block", fontSize: "0.85rem", fontWeight: 500, marginBottom: "0.4rem", color: "#475569" }}>
              Select Assigned Panchayat
            </label>
            {fetchingPanchayats ? (
              <p style={{ fontSize: "0.85rem", color: "#64748b" }}>Loading Panchayats...</p>
            ) : panchayats.length === 0 ? (
              <p style={{ fontSize: "0.85rem", color: "#ef4444" }}>No Panchayats registered yet. Please contact a Central Administrator.</p>
            ) : (
              <select
                id="panchayat"
                name="panchayat"
                value={formData.panchayat}
                onChange={handleChange}
                required
                style={{
                  width: "100%",
                  padding: "0.6rem 0.8rem",
                  border: "1px solid #cbd5e1",
                  borderRadius: "8px",
                  fontSize: "0.9rem",
                  backgroundColor: "#ffffff"
                }}
              >
                {panchayats.map((p) => (
                  <option key={p._id} value={p._id}>
                    {p.name} {p.region ? `(${p.region})` : ""}
                  </option>
                ))}
              </select>
            )}
          </div>

          <button disabled={loading || fetchingPanchayats || panchayats.length === 0} type="submit" className="btn btn--primary button-primary">
            {loading ? "Registering..." : "Register as Admin"}
          </button>
        </form>

        <p style={{ marginTop: "1rem" }}>
          Panchayat not listed?{" "}
          <Link to="/panchayat/register" className="text-link" style={{ fontWeight: 600 }}>
            Register your Panchayat here
          </Link>
        </p>

        <p>
          Already have an account?{" "}
          <Link to="/login" className="text-link">
            Login
          </Link>
        </p>
      </div>
    </main>
  );
}

export default AdminRegister;
