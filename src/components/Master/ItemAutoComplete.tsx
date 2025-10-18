import React, { useState, useEffect } from "react";
import { AutoComplete, Divider } from "antd";

export interface ItemOption {
  id: number;
  code: string;
  name: string;
  uom?: string;
  price?: number;
  [key: string]: any;
}

interface ItemAutoCompleteProps {
  value?: string;
  options: ItemOption[];
  pageSize?: number; // Number of items per page
  onChange?: (text: string) => void;
  onSelect?: (item: ItemOption) => void;
  placeholder?: string;
  className?: string;
  error?: boolean;
  disabled?: boolean;
}

const ItemAutoComplete: React.FC<ItemAutoCompleteProps> = ({
  value = "",
  options,
  pageSize = 30,
  onChange,
  onSelect,
  placeholder = "Code or Item",
  className,
  disabled = false,
}) => {
  const [inputValue, setInputValue] = useState(value);
  const [currentPage, setCurrentPage] = useState(1);

  useEffect(() => {
    setInputValue(value);
  }, [value]);

  const handleChange = (text: string) => {
    setInputValue(text);
    setCurrentPage(1); // Reset page on search
    onChange?.(text);
  };

  const handleSelect = (_selectedValue: string, option: any) => {
    const selectedItem = option as ItemOption;
    setInputValue(selectedItem.code);
    onSelect?.(selectedItem);
  };

  const filteredOptions = options.filter(
    (opt) =>
      opt.code.toLowerCase().includes(inputValue.toLowerCase()) ||
      opt.name.toLowerCase().includes(inputValue.toLowerCase())
  );

  // Pagination logic
  const paginatedOptions = filteredOptions.slice(0, currentPage * pageSize);

  const showLoadMore = paginatedOptions.length < filteredOptions.length;

  const loadMoreOptions = () => {
    setCurrentPage((prev) => prev + 1);
  };

  return (
    <AutoComplete
    disabled={disabled}
      style={{ width: "100%" }}
      value={inputValue}
      placeholder={placeholder}
      className={className}
      onChange={handleChange}
      onSelect={handleSelect}
      allowClear
      dropdownStyle={{ width: 600, maxHeight: 400, overflow: "auto" }}
      options={[
        ...paginatedOptions.map((item) => ({
          value: item.code,
          label: (
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "1fr 2fr 1fr 1fr",
                gap: "8px",
                padding: "4px 8px",
              }}
            >
              <div>{item.code}</div>
              <div>{item.name}</div>
              <div>{item.uom || "-"}</div>
              <div>{item.price != null ? item.price.toFixed(2) : "-"}</div>
            </div>
          ),
          ...item,
        })),
        ...(showLoadMore
          ? [
              {
                value: "__load_more__",
                label: (
                  <div
                    style={{
                      textAlign: "center",
                      cursor: "pointer",
                      color: "#1890ff",
                      padding: "4px 0",
                    }}
                    onClick={loadMoreOptions}
                  >
                    Load more...
                  </div>
                ),
                disabled: true,
              },
            ]
          : []),
      ]}
    />
  );
};

export default ItemAutoComplete;
