// components/DataNotFound.tsx
import React from "react";
import { ExclamationCircleOutlined } from "@ant-design/icons";

const NoPermission: React.FC<{ message?: string }> = ({ message }) => {
  return (
    <div className="flex items-center justify-center h-[60vh] text-center">
      <div>
        {/* Ant Design Icon */}
        <div className="flex justify-center mb-4">
          <ExclamationCircleOutlined style={{ fontSize: 64, color: "#f56565" }} />
        </div>
        <h1 className="text-3xl font-bold text-red-600 mb-4">
         Access Denied
        </h1>
        <p className="text-gray-500">
          {message || "Your current user role does not permit access to this module or function. Please reach out to your administrator to request the necessary permissions.."}
        </p>
      </div>
    </div>
  );
};

export default NoPermission;

