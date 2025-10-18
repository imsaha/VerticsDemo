import React, { useState, useMemo } from "react";
import {
  Modal,
  Input,
  DatePicker,
  Spin,
  Checkbox,
  Row,
  Col,
  Button,
  Pagination,
  message
} from "antd";
import dayjs from "dayjs";
import {
  useReactTable,
  getCoreRowModel,
  flexRender,
  ColumnDef,
} from "@tanstack/react-table";
import {
  useParams,
  useSearch,
  useNavigate,
  useRouter,
} from "@tanstack/react-router";
import { useAllPendingPurchaseOrderData } from "../../../../hooks/Inventory/GrnService";

interface InquiryModalProps {
  open: boolean;
  onClose: () => void;
  onSelect: (inquiry: any) => void;
  selectedBookingId?: number;
}

interface PurchaseOrder {
  poid: number;
  poNumber: string;
   supplierId: number;
  supplierName?: string;
  poDate?: string;
  mobileNo?: string;
  poNetTotal?: number;
  poStatusDescription?: string;
}

const PurchaseOrderModal: React.FC<InquiryModalProps> = ({
  open,
  onClose,
  onSelect,
}) => {
//   const [selectedInquiryId, setSelectedInquiryId] = useState<number | null>(
//     null
//   );


//Store ModuleName
  const storedName = localStorage.getItem("currentModuleName");
  const menuName = localStorage.getItem("currentMenuName");

    if (!storedName || !menuName) {
      return <div className="text-red-500">Invalid module/menu</div>;
    }

    const { screenCode } = useParams({
      from: "/erp/$moduleName/$menuName/$screenCode/",
    });

    

      const navigate = useNavigate();

    const [selectedInquiryId, setSelectedInquiryId] = useState<number[]>([]);
  const [searchText, setSearchText] = useState("");
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [page, setPage] = useState(1);

  const { data, isLoading } = useAllPendingPurchaseOrderData("inquiryList", 1, 1000, "", {}); // Load all for client-side filtering

  const inquiries = data?.data?.items || [];

  // Filter the data based on search and date
  const filteredData = useMemo(() => {
    return inquiries.filter((item: any) => {
      const matchesSearch =
        searchText === "" ||
        item.poNumber?.toLowerCase().includes(searchText.toLowerCase()) ||
        item.supplierName?.toLowerCase().includes(searchText.toLowerCase()) ||
        item.mobileNo?.toLowerCase().includes(searchText.toLowerCase());

        item.poStatusDescription?.toLowerCase().includes(searchText.toLowerCase());

      const matchesDate =
        !selectedDate ||
        dayjs(item.inquiryDate).format("YYYY-MM-DD") === selectedDate;

      return matchesSearch && matchesDate;
    });
  }, [searchText, selectedDate, inquiries]);

  // Pagination (client-side)
  const pageSize = 10;
  const paginatedData = useMemo(() => {
    const start = (page - 1) * pageSize;
    return filteredData.slice(start, start + pageSize);
  }, [page, filteredData]);

const columns: ColumnDef<any>[] = [
  {
    header: "",
    accessorKey: "poid",
    cell: ({ row }) => {
      const checked = selectedInquiryId.includes(row.original.poid);
      return (
        <Checkbox
          checked={checked}
          onChange={(e) => {
            if (e.target.checked) {
              // Get supplierId of the current row
              const newSupplierId = row.original.supplierId;

              // Get supplierId of already selected POs
              const selectedSupplierIds = inquiries
                .filter((i: PurchaseOrder) =>
                  selectedInquiryId.includes(i.poid)
                )
                .map((i:any) => i.supplierId);

              // If there are already selected POs, check supplierId consistency
              if (
                selectedSupplierIds.length > 0 &&
                selectedSupplierIds[0] !== newSupplierId
              ) {
                message.warning(
                  "You can only select purchase orders from the same supplier."
                );
                return; //  prevent selection
              }

              // Otherwise add to selection
              setSelectedInquiryId([...selectedInquiryId, row.original.poid]);
            } else {
              setSelectedInquiryId(
                selectedInquiryId.filter((id) => id !== row.original.poid)
              );
            }
          }}
        />
      );
    },
  },
  {
    header: "P.O No",
    accessorKey: "poNumber",
  },
  {
    header: "Date",
    accessorKey: "poDate",
    cell: ({ getValue }) =>
      getValue() ? dayjs(getValue() as string).format("DD-MM-YYYY") : "",
  },
  {
    header: "Supplier Name",
    accessorKey: "supplierName",
  },
  {
    header: "Mobile",
    accessorKey: "mobileNo",
  },
  {
    header: "Total",
    accessorKey: "poNetTotal",
  },
  {
    header: "Status",
    accessorKey: "poStatusDescription",
  },
  //  Hidden SupplierId column
];

  const table = useReactTable({
    data: paginatedData,
    columns,
    getCoreRowModel: getCoreRowModel(),
  });

//   const handleOk = () => {
//     const selected = inquiries.find(
//       (i: any) => i.poid === selectedInquiryId
//     );
//     if (selected) {
//       onSelect(selected);
//       onClose();
//     }
//   };
const handleOk = () => {
  if (!selectedInquiryId || selectedInquiryId.length === 0) return;

  const selected: PurchaseOrder[] = inquiries.filter((i: PurchaseOrder) =>
    selectedInquiryId.includes(i.poid)
  );

  if (selected.length === 0) return;

  // Call parent callback for each selected PO
  selected.forEach((po: PurchaseOrder) => {
    
    onSelect(po);
  });

  // Build query string with multiple IDs
    const routeModule = storedName?.toLowerCase().replace(/\s+/g, "");
     const routeMenu = menuName?.toLowerCase().replace(/\s+/g, "");

  
  navigate({
    to: `/erp/${routeModule}/${routeMenu}/${screenCode}/grn`,
    search: () => ({
      mode: "EDIT",
      id: selectedInquiryId.join(","), // e.g. ids=12,45,67
    }),
  });

  // onClose(); // optionally close modal
};



  return (
<Modal
  title="Select Purchase Order"
  open={open}
  onCancel={onClose}
  onOk={handleOk}
  width={1000}
  okText="Convert To GRN"   //  button label
  okButtonProps={{ disabled: selectedInquiryId.length === 0 }} //  enable only when checked
>
      <Row gutter={16} style={{ marginBottom: 16 }}>
        <Col span={12}>
          <Input
            placeholder="Search by Purchase Order no / name / mobile"
            value={searchText}
            onChange={(e) => {
              setSearchText(e.target.value);
              setPage(1);
            }}
          />
        </Col>
        <Col span={12}>
          <DatePicker
            style={{ width: "100%" }}
            value={selectedDate ? dayjs(selectedDate) : null}
            onChange={(date) => {
              setSelectedDate(date ? date.format("YYYY-MM-DD") : null);
              setPage(1);
            }}
          />
        </Col>
      </Row>

      <Spin spinning={isLoading}>
        <div style={{ overflowX: "auto" }}>
          <table className="ant-table" style={{ width: "100%" }}>
            <thead className="ant-table-thead">
              {table.getHeaderGroups().map((headerGroup) => (
                <tr key={headerGroup.id}>
                  {headerGroup.headers.map((header) => (
                    <th key={header.id}>
                      {flexRender(
                        header.column.columnDef.header,
                        header.getContext()
                      )}
                    </th>
                  ))}
                </tr>
              ))}
            </thead>
            <tbody className="ant-table-tbody">
              {table.getRowModel().rows.map((row) => (
                <tr key={row.id}>
                  {row.getVisibleCells().map((cell) => (
                    <td key={cell.id}>
                      {flexRender(
                        cell.column.columnDef.cell,
                        cell.getContext()
                      )}
                    </td>
                  ))}
                </tr>
              ))}
              {paginatedData.length === 0 && (
                <tr>
                  <td colSpan={columns.length}>No data found</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        <Pagination
          current={page}
          pageSize={pageSize}
          total={filteredData.length}
          onChange={(page) => setPage(page)}
          style={{ marginTop: 16, textAlign: "right" }}
        />
      </Spin>
    </Modal>
  );
};

export default PurchaseOrderModal;
