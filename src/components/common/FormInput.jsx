import {
  FormControl,
  OutlinedInput,
  Select,
  MenuItem,
  InputAdornment,
  useTheme,
} from "@mui/material";
import PropTypes from "prop-types";

const FormInput = ({
  startIcon,
  label,
  type = "text",
  placeholder,
  value,
  onChange,
  error,
  autoComplete = "off",
  containerStyle = {},
  options = [],
  id,
  labelColor = "black",
  height = "50px",
  ...props
}) => {
  const baseStyles = {
    height,
    p: "1px",
    "& .MuiOutlinedInput-root, & .MuiSelect-select": {
      borderRadius: "50px",
      bgcolor: "neutral.third",
    },
    "& .MuiOutlinedInput-notchedOutline": {
      border: "none",
    },
  };

  const mergedStyles = { ...baseStyles, ...containerStyle };

  const labelStyles = {
    marginRight: "20px",
    marginBottom: "5px",
    fontFamily: "FF Hekaya Light",
    fontSize: "24px",
    color: labelColor,
  };
  const theme = useTheme();
  const dateInputProps =
    type === "date"
      ? {
          sx: {
            direction: "ltr",
            "&::-webkit-calendar-picker-indicator": {
              marginLeft: "-100%",
              marginRight: "0",
              position: "absolute",
              left: "0",
              right: "auto",
              width: "100%",
              height: "100%",
              cursor: "pointer",
              opacity: "0",
            },
          },
        }
      : {};

  return (
    <FormControl sx={mergedStyles} variant="outlined" error={Boolean(error)}>
      <label htmlFor={id || type} style={labelStyles}>
        {label}
      </label>

      {type === "select" ? (
        <Select
          id={id}
          name={id}
          value={value}
          onChange={onChange}
          displayEmpty
          sx={{
            borderRadius: "50px",
            bgcolor: "neutral.third",
            height: "45px",
            border: error ? "1px solid red" : "none",
          }}
          startAdornment={
            startIcon ? (
              <InputAdornment position="start">{startIcon}</InputAdornment>
            ) : null
          }
        >
          <MenuItem value="" disabled>
            {placeholder}
          </MenuItem>
          {options.map((option) => (
            <MenuItem key={option.value} value={option.value}>
              {option.label}
            </MenuItem>
          ))}
        </Select>
      ) : type === "file" ? (
        <>
          <input
            type="file"
            id={id}
            name={id}
            onChange={onChange}
            style={{ display: "none" }}
            {...props}
          />

          <label
            htmlFor={id}
            style={{
              borderRadius: "50px",
              backgroundColor: theme.palette.neutral.third,
              padding: "0 20px",
              height,
              display: "flex",
              alignItems: "center",
              cursor: "pointer",
              overflow: "hidden",
              whiteSpace: "nowrap",
              textOverflow: "ellipsis",
              border: error ? "1px solid red" : "none",
              fontFamily: "FF Hekaya Light",
              fontSize: "18px",
              color: "#444",
            }}
          >
            {startIcon && (
              <span style={{ marginRight: "10px" }}>{startIcon}</span>
            )}
            {value && value.name ? value.name : placeholder || "اختر ملف..."}
          </label>
        </>
      ) : (
        <OutlinedInput
          placeholder={placeholder}
          id={id || type}
          name={id}
          type={type}
          value={value}
          onChange={onChange}
          autoComplete={autoComplete}
          {...dateInputProps}
          {...props}
          sx={{
            borderRadius: "50px",
            bgcolor: "neutral.third",
            border: error ? "1px solid red" : "none",
          }}
          startAdornment={
            startIcon ? (
              <InputAdornment position="start">{startIcon}</InputAdornment>
            ) : null
          }
        />
      )}

      {error && (
        <span style={{ color: "red", marginTop: "5px", marginRight: "20px" }}>
          {error}
        </span>
      )}
    </FormControl>
  );
};

FormInput.propTypes = {
  label: PropTypes.string.isRequired,
  type: PropTypes.string,
  placeholder: PropTypes.string,
  value: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),

  onChange: PropTypes.func,
  error: PropTypes.string,
  autoComplete: PropTypes.string,
  containerStyle: PropTypes.object,
  options: PropTypes.array,
  id: PropTypes.string.isRequired,
  startIcon: PropTypes.node,
  labelColor: PropTypes.string,
  height: PropTypes.string,
};

export default FormInput;
