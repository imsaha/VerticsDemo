import React, { useState, useMemo } from "react";
import { Select } from "antd";
import "../../styles/TableSelect.css";

interface TableSelectProps {
  data: any[];
  fields: { key: string; width?: number }[];
  headers?: string[];
  valueField: string;          // which field to use as value
  displayField: string;        // which field to show as selected label
  placeholder?: string;
  onChange?: (value: any, option: any) => void;
  value?: any;
  dropdownWidth?: number;
}

const TableSelect: React.FC<TableSelectProps> = ({
  data,
  fields,
  headers,
  valueField,
  displayField,
  placeholder = "Select...",
  onChange,
  value,
  dropdownWidth
}) => {
  const [searchTerm, setSearchTerm] = useState("");

  // Filter by all fields
  const filtered = useMemo(() => {
    if (!searchTerm) return data;
    return data.filter((item) =>
      fields.some((f) =>
        String(item[f.key] ?? "")
          .toLowerCase()
          .includes(searchTerm.toLowerCase())
      )
    );
  }, [data, fields, searchTerm]);

  // Build header row
const headerRow = (
  <div
    className="option-header"
    style={{
      display: "grid",
      gridTemplateColumns: fields.map(f => `${f.width ?? 120}px`).join(" "),
    }}
  >
    {fields.map((f, idx) => (
      <div className="cell" key={f.key}>
        {headers?.[idx] ?? f.key}
      </div>
    ))}
  </div>
);

  // Build options array
 const options = [
  {
    label: headerRow,
    value: "__header__",
    disabled: true,
  },
  ...filtered.map((item) => ({
    ...item,
    value: item[valueField],
    label: (
      <div
        className="option-row"
        style={{
          display: "grid",
          gridTemplateColumns: fields.map(f => `${f.width ?? 120}px`).join(" "),
        }}
      >
        {fields.map((f) => (
          <div className="cell" key={f.key}>
            {item[f.key]}
          </div>
        ))}
      </div>
    ),
    displayText: item[displayField],
  })),
];

  // Find selected option to show displayField text
  const selectedOption = options.find((opt) => opt.value === value);

  return (
 <Select
 className="formSelect"
  showSearch
  placeholder={placeholder}
  optionFilterProp="search"
    optionLabelProp="displayText"
  value={value}
  labelInValue={false} // keep value as primitive
  onChange={(val, option) => {
    const opt = option as any;
    if (val === "__header__") return;
    onChange?.(val, opt);
  }}
  onSearch={setSearchTerm}
  dropdownStyle={{
    maxHeight: 300,            // vertical scroll
    overflowY: "auto",         // scroll if content exceeds maxHeight
    overflowX: "auto",         // enable horizontal scroll
    whiteSpace: "nowrap",      // prevent wrapping inside columns
    padding: 0,
  }}
  dropdownRender={(menu) => (
    <div style={{ minWidth: fields.reduce((acc, f) => acc + (f.width ?? 120), 0) }}>
      {menu}
    </div>
  )}
  options={options.map((opt) => ({
    ...opt,
    search: fields.map((f) => String(opt[f.key] ?? "")).join(" "), // search by all fields
  }))}
   filterOption={(input, option) =>
    (option?.search as string)?.toLowerCase().includes(input.toLowerCase())
  }
  style={{ width: "100%" }}
  // Show displayField text in the input

/>



  );
};

export default TableSelect;
