// components/CustomDatePicker.tsx
import React from "react";
import { DatePicker, DatePickerProps } from "antd";
import dayjs, { Dayjs } from "dayjs";

// Pick all DatePicker props but override defaultValue to accept string
interface CustomDatePickerProps extends Omit<DatePickerProps<Dayjs>, "defaultValue" | "value"> {
  defaultValue?: string | Dayjs;
  value?: string | Dayjs;
}

const CustomDatePicker: React.FC<CustomDatePickerProps> = ({
  defaultValue,
  value,
  ...props
}) => {
  const dayjsDefaultValue = defaultValue
    ? typeof defaultValue === "string"
      ? dayjs(defaultValue, "YYYY-MM-DD")
      : defaultValue
    : undefined;

  const dayjsValue = value
    ? typeof value === "string"
      ? dayjs(value, "YYYY-MM-DD")
      : value
    : undefined;

  return <DatePicker defaultValue={dayjsDefaultValue} value={dayjsValue} format="DD-MM-YYYY" {...props} />;
};

export default CustomDatePicker;

