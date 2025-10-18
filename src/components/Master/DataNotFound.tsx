// components/DataNotFound.tsx
import React from "react";

const DataNotFound: React.FC<{ message?: string }> = ({ message }) => {
  return (
    <div className="flex items-center justify-center h-[60vh] text-center">
      <div>
        <h1 className="text-3xl font-bold text-red-600 mb-4">Data Not Found</h1>
        <p className="text-gray-500">
          {message || "No configuration available for this screen."}
        </p>
      </div>
    </div>
  );
};

export default DataNotFound;
