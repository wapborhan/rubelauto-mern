import { useRef } from "react";
import Toast from "../../components/shared/Toast";
import AppIcon from "../../components/shared/AppIcon";

const ProductDelete = ({ id, onDelete }) => {
  const toast = useRef(null);
  return (
    <>
      <Toast ref={toast} />
      <button
        onClick={() => onDelete(id)}
        className="text-indigo-600 hover:text-indigo-900 focus:outline-none focus:underline custom-tooltip cursor-pointer"
        data-pr-tooltip="Seized Back"
        data-pr-position="top"
      >
        <AppIcon className="trash" />
      </button>
    </>
  );
};

export default ProductDelete;
