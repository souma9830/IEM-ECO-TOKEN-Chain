import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import FormGroup from "../components/FormGroup";
import "../style/auth.styles.scss";
import Brand from "../components/Brand";
import { registerPanchayatPublic } from "../services/auth.service";

function PanchayatRegister() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    region: "",
    contactEmail: "",
    location: "",
  });
  const [successMsg, setSuccessMsg] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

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
    setSuccessMsg("");
    setLoading(true);

    try {
      const res = await registerPanchayatPublic(
        formData.name,
        formData.region,
        formData.contactEmail,
        formData.location
      );

      if (res.success) {
        setSuccessMsg(res.message || "Panchayat registered successfully!");
        setFormData({
          name: "",
          region: "",
          contactEmail: "",
          location: "",
        });
      } else {
        setErrorMsg(res.message || "Failed to register Panchayat.");
      }
    } catch (err) {
      console.error(err);
      setErrorMsg(err.response?.data?.message || "Registration failed. Please make sure the Panchayat name is unique.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main>
      <Brand />
      <div className="form-container">
        <h2>Register Your Panchayat</h2>
        <p style={{ fontSize: '0.85rem', color: '#64748b', marginBottom: '1.5rem', textAlign: 'center' }}>
          Submit a request to register a new Panchayat/Local Government Area in the GreenCoin network.
        </p>

        {successMsg && (
          <div style={{ color: "#16a34a", fontSize: "0.85rem", marginBottom: "1rem", textAlign: "center", fontWeight: 500, background: "#dcfce7", padding: "8px", borderRadius: "6px" }}>
            {successMsg}
          </div>
        )}

        {errorMsg && (
          <div style={{ color: "#ef4444", fontSize: "0.85rem", marginBottom: "1rem", textAlign: "center", fontWeight: 500, background: "#fee2e2", padding: "8px", borderRadius: "6px" }}>
            {errorMsg}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          {/* Panchayat Name */}
          <FormGroup
            label="Panchayat Name"
            id="name"
            name="name"
            type="text"
            placeholder="e.g. Demo Panchayat"
            value={formData.name}
            onChange={handleChange}
            required={true}
          />

          {/* Region */}
          <FormGroup
            label="Region / State"
            id="region"
            name="region"
            type="text"
            placeholder="e.g. West Bengal"
            value={formData.region}
            onChange={handleChange}
            required={true}
          />

          {/* Contact Email */}
          <FormGroup
            label="Contact Email"
            id="contactEmail"
            name="contactEmail"
            type="email"
            placeholder="e.g. admin@demopanchayat.gov.in"
            value={formData.contactEmail}
            onChange={handleChange}
            required={true}
          />

          {/* Location / Headquarters */}
          <FormGroup
            label="Headquarters Location"
            id="location"
            name="location"
            type="text"
            placeholder="e.g. Salt Lake City"
            value={formData.location}
            onChange={handleChange}
            required={true}
          />

          <button disabled={loading} type="submit" className="btn btn--primary button-primary">
            {loading ? "Submitting Request..." : "Submit Registration Request"}
          </button>
        </form>

        <p>
          Need to register an admin account?{" "}
          <Link to="/panchayat/admin" className="text-link">
            Admin Registration
          </Link>
        </p>
      </div>
    </main>
  );
}

export default PanchayatRegister;
