export const getErpTableStyles = (theme: string) => `
  .erp-ant-table-compact {
    height: 100% !important;
    display: flex !important;
    flex-direction: column !important;
    min-height: 0 !important; /* ensures flex children can shrink */
  }

  .erp-ant-table-compact .ant-table-container {
    border-radius: 8px;
    border: 0.5px solid ${theme === "dark" ? "#2a2a2a" : "#f0f0f0"};
    overflow: hidden;
    flex: 1 !important;
    display: flex !important;
    flex-direction: column !important;
    height: 100% !important;
    min-height: 0 !important;
  }

  .erp-ant-table-compact .ant-table,
  .erp-ant-table-compact .ant-table-content {
    border: none;
    border-radius: 8px;
    height: 100% !important;
    display: flex !important;
    flex-direction: column !important;
    min-height: 0 !important;
  }

  .erp-ant-table-compact .ant-table-thead > tr > th {
    background: ${theme === "dark" ? "#23232b" : "rgba(250, 249, 249, 1)"} !important;
    color: ${theme === "dark" ? "#e0e0e0" : "#222"} !important;
    padding: 4px 6px !important;
    height: auto !important;
    vertical-align: top !important;
    font-weight: 400 !important;
    border-right: 1px solid ${theme === "dark" ? "#333" : "#e0e0e0"} !important;
    border-bottom: 1px solid ${theme === "dark" ? "#333" : "#e0e0e0"} !important;
    white-space: nowrap !important;
    text-overflow: ellipsis !important;
    overflow: hidden !important;
  }

  .erp-ant-table-compact .ant-table-thead > tr > th:last-child {
    border-right: none !important;
  }

  .erp-ant-table-compact .filter-row > td {
    background: ${theme === "dark" ? "#2a2a32" : "#f8f8f8"} !important;
    border-bottom: 1px solid ${theme === "dark" ? "#333" : "#e0e0e0"} !important;
  }

  .filter-row input[type="text"] {
    height: 20px !important;
    font-size: 12px !important;
    font-weight: 400 !important;
    box-shadow: none !important;
    background: ${theme === "dark" ? "#23232B" : "#fff"} !important;
    color: ${theme === "dark" ? "#e0e0e0" : "#222"} !important;
    border-radius: 4px !important;
  }

  .filter-row input[type="text"]:focus {
    outline: none !important;
    border-color: ${theme === "dark" ? "#4a4a4a" : "#40a9ff"} !important;
  }

  .filter-row input[type="text"]::placeholder {
    font-weight: 300 !important;
    color: ${theme === "dark" ? "#888" : "#b0b0b0"} !important;
    opacity: 1 !important;
  }

  .erp-ant-table-compact .ant-table-body {
    flex: 1 !important;
    overflow: auto !important;
    scrollbar-width: 0.5px !important;
    min-height: 0 !important;
  }

  .erp-ant-table-compact .ant-table-body::-webkit-scrollbar {
    width: 14px !important;
    height: 14px !important;
    display: block !important;
  }

  .erp-ant-table-compact .ant-table-body::-webkit-scrollbar-thumb {
    background: #c1c1c1 !important;
    border-radius: 7px !important;
    border: 2px solid ${theme === "dark" ? "#23232b" : "#fff"} !important;
  }

  .erp-ant-table-compact .ant-table-body::-webkit-scrollbar-thumb:hover {
    background: #a8a8a8 !important;
  }

  .erp-ant-table-compact .ant-table-body::-webkit-scrollbar-track {
    background: ${theme === "dark" ? "#2a2a2a" : "#f1f1f1"} !important;
    border-radius: 8px !important;
  }

  .erp-ant-table-compact .ant-table-body::-webkit-scrollbar-corner {
    background: ${theme === "dark" ? "#2a2a2a" : "#f1f1f1"} !important;
  }

  .erp-ant-table-compact .ant-table-tbody > tr > td {
    padding: 2px 6px !important;
    font-size: 12px;
    height: 22px;
    border-radius: 0 !important;
    background: ${theme === "dark" ? "#23232b" : "#fff"};
    color: ${theme === "dark" ? "#e0e0e0" : "#222"} !important;
    border-bottom: 0.5px solid ${theme === "dark" ? "#2a2a2a" : "#f0f0f0"} !important;
    white-space: nowrap !important;
    text-overflow: ellipsis !important;
    overflow: hidden !important;
  }

  .erp-h2 {
    color: ${theme === "dark" ? "#e0e0e0" : "#3b3b3b"} !important;
  }

  .erp-ant-table-dark .ant-table-row-selected > td {
    background: #333 !important;
    color: #fff !important;
  }

  .erp-ant-table-compact .ant-table-tbody > tr.ant-table-row:hover > td {
    background: ${theme === "dark" ? "#3a3a42" : "#f5f5f5"} !important;
  }

  .erp-table-main-container {
    min-height: 100vh !important; /* auto full height */
    height: 100% !important;
    display: flex !important;
    flex-direction: column !important;
    position: relative !important;
  }

  .erp-table-wrapper {
    flex: 1 !important;
    display: flex !important;
    flex-direction: column !important;
    overflow: hidden !important;
    min-height: 0 !important;
  }

  .erp-pagination-wrapper {
    flex-shrink: 0 !important;
    padding: 8px 0 !important;
    background: ${theme === "dark" ? "#23232b" : "#fff"} !important;
    border-top: 1px solid ${theme === "dark" ? "#2a2a2a" : "#f0f0f0"} !important;
    display: flex !important;
    justify-content: flex-end !important;
  }

  .ant-pagination-options {
    margin-top: 5px;
  }
`;
