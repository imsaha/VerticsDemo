import React, { useEffect, useState } from "react";
import { Modal, Timeline, Spin, Button, Row, Col } from "antd";
import axios from "axios";
import dayjs from "dayjs";
import { GeneralService } from "../../hooks/General/GeneralService";
import { testFunction, TestType } from "../../hooks/Inventory/grn";

interface AuditHistoryModalProps {
  open: boolean;
  onClose: () => void;
  screenId: number | string;
  transactionId: number | string | undefined;
  token: string;
}

const AuditHistoryModal: React.FC<AuditHistoryModalProps> = ({
  open,
  onClose,
  screenId,
  transactionId,
  token,
}) => {
  const [logs, setLogs] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [showAll, setShowAll] = useState(false);
  // Sort logs by date descending
  const sortedLogs = [...logs].sort(
    (a, b) =>
      new Date(b.changeDate).getTime() - new Date(a.changeDate).getTime()
  );

  // Decide how many to show
  const displayedLogs = showAll ? sortedLogs : sortedLogs.slice(0, 5);

  // Function to remove 'id' from field names
  const cleanFieldName = (field: string) => field.replace(/id$/i, "");

  useEffect(() => {
    if (!open) return;
    setLoading(true);
    GeneralService.fetchAuditHistory(token, screenId, transactionId)
      .then((res) => setLogs(res))
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  }, [open, screenId, transactionId]);

  return (
    <Modal
      title="Audit History"
      open={open}
      onCancel={onClose}
      footer={null}
      width={700}
    >
      {loading ? (
        <Spin />
      ) : sortedLogs.length === 0 ? (
        <div style={{ textAlign: "center", margin: 16 }}>No history</div>
      ) : (
        <>
          {/* Created Info */}
          {sortedLogs.find((log) => log.actionName === "Insert") &&
            (() => {
              const createdLog = sortedLogs.find(
                (log) => log.actionName === "Insert"
              );
              const createdDate = dayjs(createdLog?.changeDate).format(
                "YYYY-MM-DD"
              );
              const createdTime = dayjs(createdLog?.changeDate).format("HH:mm");

              return (
                <div
                  style={{
                    marginBottom: 16,
                    padding: "8px 12px",
                    background: "#fafafa",
                    borderRadius: 6,
                  }}
                >
                  <strong>Created By:</strong>{" "}
                  <span style={{ color: "#a53a74", fontWeight: "bold" }}>
                    {createdLog?.changedBy}
                  </span>
                  <br />
                  <strong>Created Date:</strong>{" "}
                  <span style={{ color: "#a53a74", fontWeight: "bold" }}>
                    {createdDate}
                  </span>
                  <br />
                  <strong>Created Time:</strong>{" "}
                  <span style={{ color: "#a53a74", fontWeight: "bold" }}>
                    {createdTime}
                  </span>
                </div>
              );
            })()}

          {/* Update Timeline */}
          <Timeline mode="left">
            {displayedLogs
              .filter((log) => log.actionName !== "Insert")
              .map((log, idx) => {
                const date = dayjs(log.changeDate).format("YYYY-MM-DD");
                const time = dayjs(log.changeDate).format("HH:mm");

                return (
                  <Timeline.Item
                    key={idx}
                    label={
                      <>
                        {date}{" "}
                        <span
                          style={{ color: "#9e092aff", fontWeight: "bold" }}
                        >
                          {time}
                        </span>
                      </>
                    }
                    color="blue"
                  >
                    Field: <b>{cleanFieldName(log.field)}</b>
                    <br />
                    From <span style={{ color: "red" }}>
                      {log.oldValue}
                    </span> →{" "}
                    <span style={{ color: "green" }}>{log.newValue}</span>
                    <br />
                    By: <b>{log.changedBy}</b>
                  </Timeline.Item>
                );
              })}
          </Timeline>
        </>
      )}

      {sortedLogs.filter((log) => log.actionName !== "Insert").length > 5 && (
        <div style={{ textAlign: "center", marginTop: 8 }}>
          <Button type="link" onClick={() => setShowAll(!showAll)}>
            {showAll ? "Show Less" : "Show More"}
          </Button>
        </div>
      )}
    </Modal>
  );
};

export default AuditHistoryModal;
