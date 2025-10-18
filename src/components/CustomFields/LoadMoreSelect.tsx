import React, { useState, useMemo } from "react";
import { Select } from "antd";

interface LoadMoreSelectProps {
  data: { label: string; value: any }[]; // your full data array
  placeholder?: string;
  initialCount?: number; // how many to show initially
  pageSize?: number; // how many to load per click
  style?: React.CSSProperties;
  className?: string;
  onChange?: (value: any) => void; // pass selected value to parent
  value?: any; // controlled value
  option?:any;
}

const LoadMoreSelect: React.FC<LoadMoreSelectProps> = ({
  data,
  placeholder = "Select option",
  initialCount = 10,
  pageSize = 10,
  style,
  className,
  onChange,
  value,
  option
}) => {
  const [visibleCount, setVisibleCount] = useState(initialCount);
  const [searchTerm, setSearchTerm] = useState("");

  // Filter the full data array based on the search term
  const filteredData = useMemo(() => {
    if (!searchTerm) return data;
    return data.filter((item) =>
      item.label.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [data, searchTerm]);

  // Show only visibleCount items from filteredData
  const visibleItems = filteredData.slice(0, visibleCount);

  // Build options including Load More
  const options = [
    ...visibleItems.map((item) => ({
      label: item.label,
      value: item.value,
    })),
    ...(visibleCount < filteredData.length
      ? [
          {
            label: (
              <div
                style={{ textAlign: "center", color: "#1890ff", cursor: "pointer" }}
                onClick={(e) => {
                  e.stopPropagation();
                  setVisibleCount((prev) => prev + pageSize);
                }}
              >
                Load more...
              </div>
            ),
            value: "__load_more__",
            disabled: true,
          },
        ]
      : []),
  ];

  return (
    <Select
      showSearch
      allowClear
      style={{ width: "100%", ...style }}
      placeholder={placeholder}
      className={className}
      options={options}
      value={value}
      optionFilterProp="label" // needed for AntD search box to work
      filterOption={false} // we do filtering ourselves
      onSearch={(input) => {
        setSearchTerm(input);
        setVisibleCount(initialCount); // reset visibleCount on new search
      }}
      onSelect={(val) => {
        if (val === "__load_more__") return; // skip dummy
        onChange?.(val);
      }}
    />
  );
};

export default LoadMoreSelect;
