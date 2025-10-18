export const getGridStyles = (theme: string) => `
  .erp-ant-table-compact {
    display: flex !important;
    flex-direction: column !important;
  }

  .erp-ant-table-compact .ant-table-container {
    border-radius: 8px;
    border: 0.5px solid ${theme === "dark" ? "#2a2a2a" : "#f0f0f0"};
    display: flex !important;
    flex-direction: column !important;
    overflow: hidden;
    min-height: 0 !important;
  }

  /* Header */
  .erp-ant-table-compact .ant-table-thead > tr > th {
    background: ${theme === "dark" ? "#23232b" : "rgba(250, 249, 249, 1)"} !important;
    color: ${theme === "dark" ? "#e0e0e0" : "#222"} !important;
    padding: 4px 6px !important;
    vertical-align: top !important;
    font-weight: 500 !important;
    border-right: 1px solid ${theme === "dark" ? "#333" : "#e0e0e0"} !important;
    border-bottom: 1px solid ${theme === "dark" ? "#333" : "#e0e0e0"} !important;
    white-space: nowrap !important;
    text-overflow: ellipsis !important;
    overflow: hidden !important;
    position: sticky !important; /*  keeps header fixed */
    top: 0 !important;
    z-index: 2 !important;
  }

  .erp-ant-table-compact .ant-table-thead > tr > th:last-child {
    border-right: none !important;
  }

  /* Table body with scroll */
  .erp-ant-table-compact .ant-table-body {
    overflow-y: auto !important;   /*  vertical scroll */
    overflow-x: hidden !important;
    min-height: 0 !important;
    max-height: 370px !important;  /*  max height before scrolling */
  }

.erp-ant-table-compact .ant-table-tbody:empty,
.erp-ant-table-compact .ant-table-placeholder {
  max-height: none !important;
  height: auto !important;
  overflow: hidden !important;
}



  /* Table cells */
  .erp-ant-table-compact .ant-table-tbody > tr > td {
    padding: 2px 6px !important;
    font-size: 12px;
    height: 22px;
    border-radius: 0 !important;
    //background: ${theme === "dark" ? "#23232b" : "#fff"};
    color: ${theme === "dark" ? "#e0e0e0" : "#222"} !important;
    border-bottom: 0.5px solid ${theme === "dark" ? "#2a2a2a" : "#f0f0f0"} !important;
    white-space: nowrap !important;
    text-overflow: ellipsis !important;
    overflow: hidden !important;
  }

  /* Scrollbar styling */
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

  /* Hover & Selected Rows */
  .erp-ant-table-compact .ant-table-tbody > tr.ant-table-row:hover > td {
    background: ${theme === "dark" ? "#3a3a42" : "#f5f5f5"} !important;
  }

  .erp-ant-table-dark .ant-table-row-selected > td {
    background: #333 !important;
    color: #fff !important;
  }

  .erp-h2 {
    color: ${theme === "dark" ? "#e0e0e0" : "#3b3b3b"} !important;
  }

  /* Wrapper */
  .erp-table-wrapper {
    flex: 1 !important;
    display: flex !important;
    flex-direction: column !important;
    min-height: 0 !important;
    overflow: hidden !important;
  }
`;
export const getTanStackTableStyles = (theme: string) => `
.erp-tanstack-table-wrapper {
  width: 100%;
  max-height: 500px;       /* vertical limit for table scroll */
  overflow: auto;          /*  horizontal + vertical scroll only for table */
  border: 0.5px solid ${theme === "dark" ? "#2a2a2a" : "#f0f0f0"};
  border-radius: 8px;
}

.erp-tanstack-table-compact {
  width: max-content;      /* table width grows with content */
  min-width: 100%;         /* at least full container width */
  border-collapse: collapse;
}

.erp-tanstack-table-compact th,
.erp-tanstack-table-compact td {
  padding: 4px 6px;
  text-align: center;
  white-space: nowrap;     /* prevents wrapping */
  border: 1px solid ${theme === "dark" ? "#2a2a2a" : "#ccc"};
}

/* Sticky header */
.erp-tanstack-table-compact thead th {
  position: sticky;
  top: 0;
  z-index: 2;
  background: ${theme === "dark" ? "#23232b" : "#faf9f9"};
  color: ${theme === "dark" ? "#e0e0e0" : "#222"};
}

/* Hover & selected row */
.erp-tanstack-table-compact tbody tr:hover td {
  background: ${theme === "dark" ? "#3a3a42" : "#f5f5f5"};
}
.erp-tanstack-table-compact tbody tr.selected td {
  background: #333;
  color: #fff;
}
`;




