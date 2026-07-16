const FloatingInput = ({
  label,
  name,
  value,
  onChange,
  type = "text",
  error = "",
  ...rest
}) => {
  return (
    <label className={`floating-field ${error ? "has-error" : ""}`}>
      <input
        type={type}
        name={name}
        value={value}
        onChange={onChange}
        placeholder=" "
        {...rest}
      />
      <span>{label}</span>
      {error ? <small>{error}</small> : null}
    </label>
  );
};

export default FloatingInput;
