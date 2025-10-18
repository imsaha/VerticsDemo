import React, { useEffect, useState } from "react";
import {
  Form,
  Input,
  Select,
  Row,
  Col,
  Collapse,
  Tabs,
  Spin,
  message,
  InputNumber,
  Modal,
} from "antd";

import { useParams, useSearch, useNavigate } from "@tanstack/react-router";
import usePermissions from "../../../hooks/usePermissions";
import {
  showErrorPopup,
  showSuccessPopup,
} from "../../../components/Messages/Popup";
import { MinusOutlined, PlusOutlined } from "@ant-design/icons";
import Toolbar from "../../../layouts/Toolbar";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  InitDataType,
  SupplierService,
  SupplierData,
} from "../../../hooks/Purchase/SupplierService";
import { useLoadDefaultData } from "../../../hooks/loadDefaultdata";
import { Messages } from "../../../components/Messages/Messages";

const { Panel } = Collapse;

const SupplierForm: React.FC = () => {
  const token = localStorage.getItem("token") ?? "";
  const [form] = Form.useForm();

  // const [itemMasterData, setItemMasterData] = useState<any[]>([]);

  const screenId = localStorage.getItem("selectedScreenId") || "inquiry";
  const moduleName = localStorage.getItem("currentModuleName");
  const menuName = localStorage.getItem("currentMenuName");
  
  const { loadData: defaultData, loading: loadingDefaults } =
    useLoadDefaultData(screenId);

  const { screenCode } = useParams({
    from: "/erp/$moduleName/$menuName/$screenCode/add",
  });
  const { id } = useSearch({
    from: "/erp/$moduleName/$menuName/$screenCode/add",
  }) as { id?: string | number };

  const { getScreenPermission } = usePermissions();
  const permission = getScreenPermission(screenCode);
  const [activeKeys, setActiveKeys] = useState<string[]>(["1"]);
  const ALL_KEYS = ["1"];
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  //
  const { data, isLoading } = useQuery({
    queryKey: ["supplier-init", id],
    queryFn: async () => {
      const init = await SupplierService.fetchSupplierInitialize(token);
      const response = id ? await SupplierService.getById(id, token) : null;
      return { init, response };
    },
    enabled: !!token,
  });

  useEffect(() => {
    const supplier = data?.response?.data;
    if (supplier) {
      form.setFieldsValue({
        ...supplier,
      });
      // setItemMasterData(item.detailsData || []);
    } else if (defaultData) {
      // Case: create mode (no data, but defaults available)
      form.setFieldsValue({
        supplierCode: defaultData.autoDocumentNo ?? "",
      });
    }
  }, [data, defaultData, form]);

  const initData = (data?.init ?? {}) as InitDataType;

  const mutation = useMutation({
    mutationFn: (payload: SupplierData) => SupplierService.save(payload, token),
    onSuccess: () => {
    showSuccessPopup(
            id ? Messages.updatedSuccess.title : Messages.savedSuccess.title,
            id ? Messages.updatedSuccess.message : Messages.savedSuccess.message
          );
      queryClient.invalidateQueries({ queryKey: ["supplier-data"] });
      navigateBack();
    },
    onError: (error: any) => {
     showErrorPopup(Messages.savedError.title,error.message + " " + error.details);
      console.error("Save error:", error);
    },
  });

const fieldLabels: Record<string, string> = {
  supplierCode: "Supplier Code",
  supplierName: "Name",
  mobileNo: "Mobile",
  email: "Email",
  ledgerGroup: "Ledger Group",
};


const onFinishFailed = ({ errorFields }: any) => {
  // Map errors with friendly field labels
  const errorMessages = errorFields
    .map((err: any) => {
      const fieldName = err.name[0];
      const label = fieldLabels[fieldName] || fieldName;
      return err.errors.map(() => `${label}, `);
    })
    .flat();

  // Show modal with all errors
  Modal.error({
    title: "Validation Error",
    content: (
      <div>
        {/* <p>Please fix the following issues:</p> */}
        {/* shamlin */}
        <p>Please fill the following field:</p>
        <span>{errorMessages.join("")}</span>
      </div>
    ),
    centered: true,
  });
};
  const handleFinish = (values: any) => {
    mutation.mutate(values);
  };

  const LedgerGroupOptions = (initData?.ledgerGroup ?? []).map(
    (ledger: { name: any; id: any }) => ({
      label: ledger.name,
      value: ledger.id,
    })
  );

  const navigateBack = () => {
    const routeModule = moduleName?.toLowerCase().replace(/\s+/g, "");
    const routeMenu = menuName?.toLowerCase().replace(/\s+/g, "");
    navigate({ to: `/erp/${routeModule}/${routeMenu}/${screenCode}` });
  };

  //Toolbar expand/collapse handlers
  const handleExpandAll = () => setActiveKeys(ALL_KEYS);
  const handleCollapseAll = () => setActiveKeys([]);

  if (isLoading) return <Spin spinning />;

  return (
    <div className="employee-form-container">
      <Toolbar
        toolbarType="EDIT"
        selectedRow={42}
        allowCreate={permission?.canAdd}
        allowUpdate={permission?.canEdit}
        allowDelete={permission?.canDelete}
        totalAttachments={3}
        allowPost
        allowPrint
        onSave={() => form.submit()}
        onClear={() => {
          form.resetFields();
          //   setPropertyUnitData(null);

          const routeModule = moduleName?.toLowerCase().replace(/\s+/g, "");
          const routeMenu = menuName?.toLowerCase().replace(/\s+/g, "");
          navigate({
            to: `/erp/${routeModule}/${routeMenu}/${screenCode}/add`,
            search: () => ({}), // wipe the id param
            replace: true,
          });
        }}
        onDelete={async () => {
          const supplierCode = form.getFieldValue("supplierId");
          const res: any = await SupplierService.remove(supplierCode, token);
          if (res && res.success) {
            showSuccessPopup(
              Messages.deletedSuccess.title,
              Messages.deletedSuccess.message
            );
            navigateBack();
          } else {
            showErrorPopup(
              Messages.deletedError.title,
              res.message + " " + (res.details ?? "")
            );
          }
        }}
        onExpandAll={handleExpandAll}
        onCollapseAll={handleCollapseAll}
        onClose={navigateBack}
        // …wire up the rest of the callbacks here
      />
      <Form
        form={form}
        layout="vertical"
        onFinish={handleFinish}
        onFinishFailed={onFinishFailed}
        autoComplete="off"
      >
        {/* ---------------- COLLAPSE : SUPPLIER DETAILS ------------------- */}
        <Collapse
          defaultActiveKey={["1"]}
          activeKey={activeKeys}
          onChange={(keys) => setActiveKeys(keys as string[])}
          className="custom-collapse"
          expandIconPosition="end"
          expandIcon={({ isActive }) =>
            isActive ? (
              <MinusOutlined style={{ fontSize: 16, color: "#a11f5c" }} />
            ) : (
              <PlusOutlined style={{ fontSize: 16, color: "#a11f5c" }} />
            )
          }
        >
          <Panel header="Supplier Form" key="1">
            <Row gutter={[16, 16]}>
              {/* hidden keys */}
              <Form.Item name="rowVersion" hidden>
                <Input />
              </Form.Item>
              <Form.Item name="supplierId" hidden>
                <Input />
              </Form.Item>
              <Form.Item name="ledgerID" hidden>
                <Input />
              </Form.Item>

              <Col span={8}>
                <div className="formGroup">
                  <span className="formLabel">Supplier Code</span>
                  <Form.Item name="supplierCode" noStyle>
                    <Input readOnly className="formInput" />
                  </Form.Item>
                </div>
              </Col>

              <Col span={8}>
                <div className="formGroup">
                  <label className="formLabel">Name</label>
                  <Form.Item
                    name="supplierName"
                    noStyle
                    rules={[{ required: true }]}
                  >
                    <Input className="formInput" />
                  </Form.Item>
                </div>
              </Col>
              <Col span={8}>
                <div className="formGroup">
                  <label className="formLabel">Mobile</label>
                  <Form.Item
                    name="mobileNo"
                    noStyle
                    rules={[{ required: true }]}
                  >
                    <Input className="formInput" />
                  </Form.Item>
                </div>
              </Col>
              <Col span={8}>
                <div className="formGroup">
                  <label className="formLabel">Email</label>
                  <Form.Item name="email" noStyle>
                    <Input className="formInput" />
                  </Form.Item>
                </div>
              </Col>

              {/* select lists ----------------------------------------- */}

              <Col span={8}>
                <div className="formGroup">
                  <label className="formLabel">Ledger Group</label>
                  <Form.Item
                    name="ledgerGroup"
                    rules={[{ required: true }]}
                    noStyle
                  >
                    <Select
                      options={LedgerGroupOptions}
                      placeholder="Ledger Group"
                      className="formSelect"
                    />
                  </Form.Item>
                </div>
              </Col>
            </Row>
          </Panel>
        </Collapse>
      </Form>
    </div>
  );
};

export default SupplierForm;
