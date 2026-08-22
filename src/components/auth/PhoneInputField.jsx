"use client";

import PhoneInput from "react-phone-number-input";
import "react-phone-number-input/style.css";

export function PhoneInputField({
  label,
  value,
  onChange,
  error,
  required = false,
  defaultCountry = "BD",
}) {
  return (
    <div>
      <label
        className="mb-2 block text-sm font-medium text-ink"
        htmlFor="phone"
      >
        {label} {required && "*"}
      </label>

      <div
        className={`w-full rounded-control border bg-canvas px-3.5 py-3 text-ink outline-none transition focus-within:border-brand focus-within:ring-4 focus-within:ring-brand-glow ${
          error ? "border-danger focus-within:ring-danger-glow" : "border-line"
        }`}
      >
        <PhoneInput
          id="phone"
          international
          defaultCountry={defaultCountry}
          value={value}
          onChange={onChange}
          placeholder="Enter phone number"
          className="phone-input w-full"
        />
      </div>

      {error && (
        <p className="mt-2 text-sm text-danger" id="phone-error" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
