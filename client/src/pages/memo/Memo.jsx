"use client";
import { useState, useEffect } from "react";
import { ConfirmDialog, confirmDialog } from "../../components/shared/ConfirmDialog";
import "jspdf-autotable";
import MemoForm from "./MemoForm";
import MemoTable from "./MemoTable";
import { exportExcel, exportPDF } from "./exportUtils";
import { printMemo } from "./printMemo";
import { useSelector } from "react-redux";
import AppIcon from "../../components/shared/AppIcon";

const Memo = () => {
  const { name } = useSelector((state) => state.userStore);
  const [product, setProduct] = useState({
    id: "",
    description: "",
    partNo: "",
    model: "",
    company: "",
    quantity: "",
    unitType: "",
    rate: "",
    discount: "",
  });
  const [memos, setMemos] = useState([]);
  const [editId, setEditId] = useState(null);

  const [transport, setTransport] = useState(0);
  const [overallDiscount, setOverallDiscount] = useState(0);
  const [prevDue, setPrevDue] = useState(0);
  const [paidAmount, setPaidAmount] = useState(0);

  useEffect(() => {
    const savedMemos = JSON.parse(localStorage.getItem("memos") || "[]");
    setMemos(savedMemos);
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setProduct((prev) => ({
      ...prev,
      [name]:
        name === "quantity" || name === "rate" || name === "discount"
          ? Number(value)
          : value,
    }));
  };

  const handleSave = (data) => {
    if (editId) {
      const updated = memos.map((item) =>
        item.id === editId ? { ...data, id: editId } : item
      );
      setMemos(updated);
      localStorage.setItem("memos", JSON.stringify(updated));
      setEditId(null);
    } else {
      const newProduct = { ...data, id: Date.now().toString() };
      const updated = [...memos, newProduct];
      setMemos(updated);
      localStorage.setItem("memos", JSON.stringify(updated));
    }
  };

  const resetEdit = () => {
    setEditId(null);
  };

  const handleDelete = (id) => {
    confirmDialog({
      message: "Are you sure you want to delete this memo?",
      header: "Confirm Delete",
      icon: "pi pi-exclamation-triangle",
      accept: () => {
        const updated = memos.filter((item) => item.id !== id);
        setMemos(updated);
        localStorage.setItem("memos", JSON.stringify(updated));
      },
    });
  };

  const handleEdit = (id) => {
    const selected = memos.find((item) => item.id === id);
    if (selected) {
      setProduct(selected);
      setEditId(id);
    }
  };

  const resetForm = () => {
    setProduct({
      id: "",
      description: "",
      partNo: "",
      model: "",
      company: "",
      quantity: "",
      unitType: "",
      rate: "",
      discount: "",
    });
    setEditId(null);
  };

  const calculateAmount = (item) => {
    const subtotal = item.quantity * item.rate;
    const discountValue = (subtotal * item.discount) / 100;
    return subtotal - discountValue;
  };

  const totalAmount = () => {
    return memos.reduce((sum, item) => sum + calculateAmount(item), 0);
  };

  const grandTotal = () => {
    return (
      totalAmount() +
      Number(prevDue) -
      Number(paidAmount) -
      Number(overallDiscount) +
      Number(transport)
    );
  };

  const tabID = (data, props) => {
    return props.rowIndex + 1;
  };

  // Footer group for summary rows
  // Form props to pass down
  const formProps = {
    product,
    editId,
    handleChange,
    handleSave,
    resetForm,
  };

  // Footer summary & table props to pass down
  const tableProps = {
    memos,
    calculateAmount,
    tabID,
    handleEdit,
    handleDelete,
    footerProps: {
      totalAmount,
      prevDue,
      setPrevDue,
      paidAmount,
      setPaidAmount,
      overallDiscount,
      setOverallDiscount,
      transport,
      setTransport,
      grandTotal,
    },
  };
  const totals = {
    totalAmount,
    prevDue,
    paidAmount,
    overallDiscount,
    transport,
    grandTotal,
  };

  return (
    <div className="p-5 space-y-5">
      <h1 className="text-2xl font-bold">Memo Management</h1>
      <ConfirmDialog />
      <MemoForm
        onSave={handleSave}
        editProduct={editId ? memos.find((m) => m.id === editId) : null}
        resetEdit={resetEdit}
      />

      <div className="card">
        <div className="flex flex-wrap gap-2 mb-3">
          <button
            type="button"
            onClick={() => exportExcel(memos, calculateAmount)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg shadow-sm cursor-pointer transition-colors"
          >
            <AppIcon className="file-excel text-xs" />
            Export to Excel
          </button>
          <button
            type="button"
            onClick={() => exportPDF(memos, calculateAmount, totals)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-red-600 hover:bg-red-700 rounded-lg shadow-sm cursor-pointer transition-colors"
          >
            <AppIcon className="file-pdf text-xs" />
            Export to PDF
          </button>
          <button
            type="button"
            onClick={() => printMemo(memos, calculateAmount, totals, name)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-amber-600 hover:bg-amber-700 rounded-lg shadow-sm cursor-pointer transition-colors"
          >
            <AppIcon className="print text-xs" />
            Print Memo
          </button>
        </div>
        <MemoTable {...tableProps} />
      </div>
    </div>
  );
};

export default Memo;
