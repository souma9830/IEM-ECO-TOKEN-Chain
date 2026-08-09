import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import FormGroup from "../components/FormGroup";
import "../style/auth.styles.scss";
import Brand from "../components/Brand";
import useAuth from "../hooks/useAuth";


import { getPublicPanchayats } from "../services/auth.service";

function Register() {
  const navigate = useNavigate();
  const { loading, handleRegister } = useAuth();
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    rollNo: "",
    panchayat: "",
  });
  const [panchayats, setPanchayats] = useState([]);
  const [fetchingPanchayats, setFetchingPanchayats] = useState(true);
  const [errorMsg, setErrorMsg] = useState("");

  React.useEffect(() => {
    async function loadPanchayats() {
      try {
        const res = await getPublicPanchayats();
        if (res.success) {
          setPanchayats(res.panchayats || []);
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
    setFormData((prev) => {
      return {
        ...prev,
        [name]: value,
      };
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg("");

    if (!formData.panchayat) {
      setErrorMsg("Please select your Panchayat before registering.");
      return;
    }

    const resUser = await handleRegister(
      formData.name,
      formData.email,
      formData.password,
      formData.rollNo,
      "user",
      formData.panchayat
    );

    if (resUser) {
      if (resUser.role === "central_admin") navigate("/central");
      else if (resUser.role === "admin") navigate("/");
      else navigate("/users");
    } else {
      setErrorMsg("Registration failed. Please note that your account starts as pending approval by the Panchayat Admin.");
    }
  };

  return (
    <main>
      <Brand />
      <div className="form-container">
        <h2>Citizen Registration</h2>
        <p style={{ fontSize: "0.85rem", color: "#64748b", marginBottom: "1.5rem", textAlign: "center" }}>
          Register to join your local Panchayat waste management & rewards network.
        </p>

        {errorMsg && (
          <div style={{ color: "#ef4444", fontSize: "0.85rem", marginBottom: "1rem", textAlign: "center", fontWeight: 500, background: "#fee2e2", padding: "8px", borderRadius: "6px" }}>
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
            placeholder="Enter name"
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
            placeholder="Enter email"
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

          {/* Panchayat Dropdown */}
          <div className="form-group" style={{ display: "flex", flexDirection: "column", gap: "8px", marginBottom: "1rem" }}>
            <label htmlFor="panchayat" style={{ fontWeight: 500, color: "#334155" }}>
              Select Panchayat
            </label>
            {fetchingPanchayats ? (
              <p style={{ fontSize: "0.85rem", color: "#64748b" }}>Loading approved Panchayats...</p>
            ) : panchayats.length === 0 ? (
              <p style={{ fontSize: "0.85rem", color: "#ef4444" }}>
                No approved Panchayats available. Please ask your Panchayat to register first.
              </p>
            ) : (
              <select
                id="panchayat"
                name="panchayat"
                value={formData.panchayat}
                onChange={handleChange}
                required={true}
                style={{
                  padding: "10px",
                  borderRadius: "6px",
                  border: "1px solid #cbd5e1",
                  fontSize: "0.9rem",
                  width: "100%",
                }}
              >
                <option value="">-- Choose Panchayat --</option>
                {panchayats.map((p) => (
                  <option key={p._id} value={p._id}>
                    {p.name} {p.region ? `(${p.region})` : ""}
                  </option>
                ))}
              </select>
            )}
          </div>

          <button disabled={loading || fetchingPanchayats || panchayats.length === 0} type="submit" className="btn btn--primary button-primary">
            {loading ? "Registering..." : "Register"}
          </button>
        </form>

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

export default Register;