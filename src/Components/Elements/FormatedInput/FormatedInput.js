import React, { useRef } from "react";
import { Input } from "antd";
import { NumericFormat } from "react-number-format";
import styles from "../floating-label.module.css";

export const FormattedInputs = ({
  autoComplete,
  label,
  Label,
  value,
  size,
  change,
  name,
  required,
  disable,
  type,
  textLength,
  minLength,
  fullWidth,
  placeholder,
  onblur,
  maxLength,
}) => {
  const lastValues = useRef(null);
  return (
    <>
      {label ? (
        <b className="u-font-size-0_7rem">
          {label}
          {required ? (
            <i className="u-font-size-0_7rem u-color-red">*</i>
          ) : null}
        </b>
      ) : null}
      <div className={Label ? styles.wrapper : undefined}>
        {Label ? (
          <span className={styles.floatingLabel}>
            {Label}
            {required ? <span style={{ color: "red" }}> *</span> : null}
          </span>
        ) : null}
        {/* react-number-format's customInput renders antd's Input as the
            actual DOM element and handles all ref-forwarding internally —
            this replaces the previous MUI TextField + inputComponent +
            hand-built forwardRef/inputRef-stripping dance entirely, rather
            than porting it (that plumbing caused a real crash earlier in
            this migration and was fragile). */}
        <NumericFormat
          customInput={Input}
          required={required ? true : false}
          thousandsGroupStyle="thousand"
          decimalSeparator="."
          thousandSeparator={true}
          decimalScale={2}
          type={type}
          value={value === null ? "" : value}
          autoComplete={autoComplete}
          onBlur={onblur}
          placeholder={placeholder}
          size="large"
          name={name}
          disabled={disable}
          maxLength={maxLength}
          minLength={minLength}
          style={{
            width: fullWidth ? "100%" : undefined,
          }}
          // Only pass on changes the user typed, not programmatic value updates
          // (e.g. an API response populating the field). react-number-format
          // v4 has no `sourceInfo` argument (that's v5), so a sourceInfo check
          // blocked every change. In v4 a keystroke runs onValueChange, then
          // onChange; a programmatic update runs onValueChange only. So keep
          // the parsed value from onValueChange and forward it from onChange.
          // (react-number-format v5 keeps that order; its sourceInfo argument
          // is not needed for this.)
          onValueChange={(values) => {
            lastValues.current = values;
          }}
          onChange={() => {
            if (typeof change !== "function") return;
            change({
              target: {
                name: name,
                value: lastValues.current?.value,
              },
            });
          }}
        />
      </div>
    </>
  );
};
