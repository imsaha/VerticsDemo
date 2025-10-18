import { Modal, Space, Typography } from "antd";
import type { ModalFuncProps } from "antd/es/modal";
import { CheckCircleTwoTone, CloseCircleTwoTone } from "@ant-design/icons";

const { Text } = Typography;

type Variant = "success" | "error";

function openModal(
  variant: Variant,
  title: string,
  content?: React.ReactNode,
  extra?: Omit<ModalFuncProps, "title" | "content" | "icon">
) {
  const icon =
    variant === "success" ? (
      <CheckCircleTwoTone
        twoToneColor={["#c4e4b7ff", "#2b740e"]}
        style={{ fontSize: 48 }}
      />
    ) : (
      <CloseCircleTwoTone twoToneColor="#940d0fff" style={{ fontSize: 48 }} />
    );

  Modal.confirm({
    icon,
    title: <Text strong>{title}</Text>,
    content: <Space direction="vertical">{content}</Space>,
    okText: "OK",
    okButtonProps: {
      type: variant === "success" ? "primary" : "primary",
      shape: "round",
      style: { minWidth: 96, backgroundColor: "#a53a74" },
    },
    cancelButtonProps: { style: { display: "none" } }, // hide Cancel
    centered: true,
    maskClosable: false,
    className: `feedback-modal ${variant}`, // hook for custom CSS
    ...extra,
  });
}

export const showSuccessPopup = (
  title: string,
  content?: React.ReactNode,
  extra?: Omit<ModalFuncProps, "title" | "content">
) => openModal("success", title, content, extra);

export const showErrorPopup = (
  title: string,
  content?: React.ReactNode,
  extra?: Omit<ModalFuncProps, "title" | "content">
) => openModal("error", title, content, extra);

/* unchanged — still shows a stack of errors one at a time */
// export function showErrorsSequentially(
//   errors: string[] | undefined | null,
//   title = "Validation error"
// ) {
//   if (!errors?.length) return;
//   const [current, ...rest] = errors;
//   showErrorPopup(title, current, {
//     okText: rest.length ? "Next" : "OK",
//     onOk: () => showErrorsSequentially(rest, title),
//   });
// }
export function showErrorsSequentially(
  errors: string[] | string | undefined | null,
  title = "Validation error"
) {
  if (!errors) return;

  const errorList = typeof errors === "string" ? [errors] : errors;
  if (!errorList.length) return;

  const [current, ...rest] = errorList;
  showErrorPopup(title, current, {
    okText: rest.length ? "Next" : "OK",
    onOk: () => showErrorsSequentially(rest, title),
  });
}
