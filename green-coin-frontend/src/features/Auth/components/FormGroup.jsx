function FormGroup({ label, id, name, type, placeholder, value, onChange, autoComplete, required }) {
  return (
    <>
        <label htmlFor={id}>{label}</label>
          <input
            className="input"
            id={id}
            name={name}
            type={type}
            placeholder={placeholder}
            value={value}
            onChange={onChange}
            autoComplete={autoComplete}
            required={required}
          />
    </>
  )
}

export default FormGroup