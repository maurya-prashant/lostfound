const FormField = ({
  id,
  name,
  type = "text",
  label,
  value,
  onChange,
  placeholder,
}) => {
  return (
    <div>
      <label htmlFor={id} className="block text-sm font-medium text-gray-700 mb-2">
        {label}
      </label>
      <input
        type={type}
        id={id}
        name={name}
        value={value}
        onChange={onChange}
        className="w-full rounded-xl border border-gray-300 px-4 py-3 focus:ring-2 focus:ring-black focus:border-transparent outline-none transition"
        placeholder={placeholder}
      />
    </div>
  );
};

export default FormField;
