import React, { useEffect } from "react";
import { Form, Input, Select, Button } from "antd";
import {
  showSuccessPopup,
  showErrorsSequentially,
  showErrorPopup,
} from "../Messages/Popup";
import { useSaveEntity } from "../../hooks/CommonApi"; // Assuming this is your hook
import { Messages } from "../Messages/Messages";

interface Column {
  header: string;
  accessor: string | null;
}

interface CommonFormProps {
  mode: "add" | "edit";
  initialData: any;
  onClose: () => void;
  addpoint: string;
  idField: string;
  screenCode: string;
  columns: Column[];
  initData?: Record<string, any[]>; // Initialization data with dropdown options
  dropdownFieldMap?: Record<
    string,
    { dataKey: string; valueKey: string; labelKey: string }
  >;
  allpaged?: string; // Optional, used for paginated data retrieval
}

const MasterForm: React.FC<CommonFormProps> = ({
  mode,
  initialData,
  onClose,
  addpoint,
  idField,
  screenCode,
  columns,
  initData = {}, // default empty object
}) => {
  const [form] = Form.useForm();
  const saveMutation = useSaveEntity();

  // Set form initial values on edit mode
  useEffect(() => {
    if (mode === "edit" && initialData) {
       // <- Debugging
      form.setFieldsValue(initialData);
    } else {
      form.resetFields();
    }
  }, [mode, initialData, form]);

  // Single renderField to handle dropdown or input dynamically
  const dropdownFieldMap: Record<
    string,
    { dataKey: string; valueKey: string; labelKey: string }
  > = {
    agentLocationId: {
      dataKey: "propertyLocation",
      valueKey: "id",
      labelKey: "name",
    },
  };

  const renderField = (fieldKey: string, label: string) => {
    const dropdownConfig = dropdownFieldMap[fieldKey];
    const options = dropdownConfig
      ? initData[dropdownConfig.dataKey]
      : undefined;

    if (options && Array.isArray(options)) {
      return (
        <Form.Item
          key={fieldKey}
          label={label}
          name={fieldKey}
          rules={[
            { required: true, message: `Please select ${label.toLowerCase()}` },
          ]}
        >
          <Select placeholder={`Select ${label.toLowerCase()}`}>
            {options.map((opt: any) => (
              <Select.Option
                key={opt[dropdownConfig.valueKey]}
                value={opt[dropdownConfig.valueKey]}
              >
                {opt[dropdownConfig.labelKey]}
              </Select.Option>
            ))}
          </Select>
        </Form.Item>
      );
    }

    return (
      <Form.Item
        key={fieldKey}
        label={label}
        name={fieldKey}
        rules={[
          { required: true, message: `Please enter ${label.toLowerCase()}` },
        ]}
      >
        <Input placeholder={`Enter ${label.toLowerCase()}`} />
      </Form.Item>
    );
  };

  const onFinish = async (values: any) => {
    try {
      const payload = {
        ...values,
        [idField]: mode === "edit" ? initialData[idField] : 0,
        tenantID: 0,
        createdUser: 0,
        modifiedUser: 0,
        createdDate: new Date().toISOString(),
        modifiedDate: new Date().toISOString(),
        rowVersion: mode === "edit" ? initialData.rowVersion : "",
      };

      const result = await saveMutation.mutateAsync({
        addpoint,
        data: payload,
      });

      if (!result.success) {
        showErrorPopup(Messages.savedError.title, result.message + " " + result.details);
        return;
      }

      showSuccessPopup(
        mode === "add" ? Messages.savedSuccess.title : Messages.updatedSuccess.title,
        mode === "add" ? Messages.savedSuccess.message : Messages.updatedSuccess.message
      );
      onClose();
    } catch (err: any) {
      const data = (err as any)?.response?.data;
      const errors: string[] =
        Array.isArray(data?.errors) && data.errors.length
          ? data.errors
          : [data?.message || (err as Error).message];

       showErrorPopup(Messages.savedError.title, err.message);
    }
  };

  return (
    <Form form={form} layout="vertical" onFinish={onFinish}>
      {columns
        .filter((col) => col.accessor !== null)
        .map((col) => renderField(col.accessor!, col.header))}

      <Form.Item style={{ textAlign: "right", marginTop: 24 }}>
        <Button
          className="cancelButton"
          onClick={onClose}
          style={{ marginRight: 8 }}
        >
          {mode === "add" ? "Close" : "Cancel"}
        </Button>
        <Button type="primary" htmlType="submit">
          {mode === "add" ? "Submit" : "Update"}
        </Button>
      </Form.Item>
    </Form>
  );
};

export default MasterForm;
