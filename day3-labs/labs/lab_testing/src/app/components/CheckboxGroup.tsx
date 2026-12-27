interface CheckboxGroupProps<T extends string> {
  legend: string;
  options: readonly { value: T; label: string }[];
  selected: readonly T[];
  onChange: (selected: T[]) => void;
  error?: string;
}

/** Used twice: the roles of a user, and the permissions of a role. */
export function CheckboxGroup<T extends string>({ legend, options, selected, onChange, error }: CheckboxGroupProps<T>) {
  const toggle = (value: T) =>
    onChange(selected.includes(value) ? selected.filter((v) => v !== value) : [...selected, value]);

  return (
    <fieldset className="field">
      <legend>{legend}</legend>
      {options.map(({ value, label }) => (
        <label key={value} className="row">
          <input type="checkbox" checked={selected.includes(value)} onChange={() => toggle(value)} />
          {label}
        </label>
      ))}
      {error && <small className="field-error">{error}</small>}
    </fieldset>
  );
}
