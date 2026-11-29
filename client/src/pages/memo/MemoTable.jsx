import PropTypes from "prop-types";
import AppIcon from "../../components/shared/AppIcon";

const MemoTable = ({
  memos,
  calculateAmount,
  handleEdit,
  handleDelete,
  footerProps,
}) => {
  const {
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
  } = footerProps;

  return (
    <div className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse text-xs md:text-sm">
          <thead>
            <tr className="bg-gray-50 border-b border-gray-200 text-gray-600 font-semibold uppercase text-xs tracking-wider">
              <th className="py-3 px-3 text-center w-12">SL</th>
              <th className="py-3 px-3 min-w-[14rem]">Product Name</th>
              <th className="py-3 px-3">Part No</th>
              <th className="py-3 px-3">Model</th>
              <th className="py-3 px-3">Company</th>
              <th className="py-3 px-3 text-right">Qty</th>
              <th className="py-3 px-3">Type</th>
              <th className="py-3 px-3 text-right">Rate</th>
              <th className="py-3 px-3 text-right">Disc (%)</th>
              <th className="py-3 px-3 text-right">Amount</th>
              <th className="py-3 px-3 text-center w-24">Actions</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-gray-100">
            {memos.length === 0 ? (
              <tr>
                <td colSpan={11} className="py-10 text-center text-gray-400">
                  <AppIcon className="inbox text-2xl mb-1 block" />
                  No memo items added yet
                </td>
              </tr>
            ) : (
              memos.map((rowData, idx) => (
                <tr
                  key={rowData.id || idx}
                  className="hover:bg-blue-50/40 odd:bg-white even:bg-gray-50/40 transition-colors"
                >
                  <td className="py-2.5 px-3 text-center text-gray-500 font-mono text-xs">
                    {idx + 1}
                  </td>
                  <td className="py-2.5 px-3 font-medium text-gray-900">
                    {rowData.description}
                  </td>
                  <td className="py-2.5 px-3 font-mono text-gray-600">
                    {rowData.partNo || "—"}
                  </td>
                  <td className="py-2.5 px-3 text-gray-700">
                    {rowData.model || "—"}
                  </td>
                  <td className="py-2.5 px-3 text-gray-700">
                    {rowData.company || "—"}
                  </td>
                  <td className="py-2.5 px-3 text-right font-mono">
                    {rowData.quantity}
                  </td>
                  <td className="py-2.5 px-3 text-gray-600">
                    {rowData.unitType}
                  </td>
                  <td className="py-2.5 px-3 text-right font-mono">
                    {rowData.rate}
                  </td>
                  <td className="py-2.5 px-3 text-right font-mono">
                    {rowData.discount}
                  </td>
                  <td className="py-2.5 px-3 text-right font-semibold text-gray-900 font-mono">
                    {calculateAmount(rowData).toFixed(2)}
                  </td>
                  <td className="py-2.5 px-3 text-center">
                    <div className="flex items-center justify-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => handleEdit(rowData.id)}
                        className="p-1.5 bg-emerald-500 hover:bg-emerald-600 text-white rounded-md shadow-xs cursor-pointer transition-colors"
                        title="Edit"
                      >
                        <AppIcon className="pencil text-xs" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(rowData.id)}
                        className="p-1.5 bg-red-500 hover:bg-red-600 text-white rounded-md shadow-xs cursor-pointer transition-colors"
                        title="Delete"
                      >
                        <AppIcon className="trash text-xs" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>

          <tfoot className="bg-gray-50 border-t-2 border-gray-200 text-xs md:text-sm">
            <tr>
              <td colSpan={9} className="py-2 px-3 text-right font-semibold text-gray-600">
                Total Amount:
              </td>
              <td colSpan={2} className="py-2 px-3 font-bold text-gray-900 font-mono">
                {totalAmount().toFixed(2)}
              </td>
            </tr>
            <tr>
              <td colSpan={9} className="py-2 px-3 text-right font-semibold text-gray-600">
                Previous Due:
              </td>
              <td colSpan={2} className="py-1.5 px-3">
                <input
                  type="number"
                  value={prevDue}
                  onChange={(e) => setPrevDue(Number(e.target.value))}
                  className="w-36 px-2.5 py-1 text-sm bg-white border border-gray-300 rounded-md outline-none focus:border-blue-500 font-mono"
                />
              </td>
            </tr>
            <tr>
              <td colSpan={9} className="py-2 px-3 text-right font-semibold text-gray-600">
                Paid Amount:
              </td>
              <td colSpan={2} className="py-1.5 px-3">
                <input
                  type="number"
                  value={paidAmount}
                  onChange={(e) => setPaidAmount(Number(e.target.value))}
                  className="w-36 px-2.5 py-1 text-sm bg-white border border-gray-300 rounded-md outline-none focus:border-blue-500 font-mono"
                />
              </td>
            </tr>
            <tr>
              <td colSpan={9} className="py-2 px-3 text-right font-semibold text-gray-600">
                Overall Discount:
              </td>
              <td colSpan={2} className="py-1.5 px-3">
                <input
                  type="number"
                  value={overallDiscount}
                  onChange={(e) => setOverallDiscount(Number(e.target.value))}
                  className="w-36 px-2.5 py-1 text-sm bg-white border border-gray-300 rounded-md outline-none focus:border-blue-500 font-mono"
                />
              </td>
            </tr>
            <tr>
              <td colSpan={9} className="py-2 px-3 text-right font-semibold text-gray-600">
                Transport:
              </td>
              <td colSpan={2} className="py-1.5 px-3">
                <input
                  type="number"
                  value={transport}
                  onChange={(e) => setTransport(Number(e.target.value))}
                  className="w-36 px-2.5 py-1 text-sm bg-white border border-gray-300 rounded-md outline-none focus:border-blue-500 font-mono"
                />
              </td>
            </tr>
            <tr className="bg-gray-100 border-t border-gray-300">
              <td colSpan={9} className="py-2.5 px-3 text-right font-bold text-gray-800">
                Grand Total:
              </td>
              <td colSpan={2} className="py-2.5 px-3 font-extrabold text-blue-700 font-mono">
                {grandTotal().toFixed(2)}
              </td>
            </tr>
          </tfoot>
        </table>
      </div>
    </div>
  );
};

MemoTable.propTypes = {
  memos: PropTypes.arrayOf(
    PropTypes.shape({
      id: PropTypes.oneOfType([PropTypes.number, PropTypes.string]).isRequired,
      description: PropTypes.string.isRequired,
      partNo: PropTypes.string.isRequired,
      model: PropTypes.string.isRequired,
      company: PropTypes.string.isRequired,
      quantity: PropTypes.oneOfType([PropTypes.number, PropTypes.string])
        .isRequired,
      rate: PropTypes.oneOfType([PropTypes.number, PropTypes.string])
        .isRequired,
      discount: PropTypes.oneOfType([PropTypes.number, PropTypes.string])
        .isRequired,
    }),
  ).isRequired,
  calculateAmount: PropTypes.func.isRequired,
  handleEdit: PropTypes.func.isRequired,
  handleDelete: PropTypes.func.isRequired,
  footerProps: PropTypes.shape({
    totalAmount: PropTypes.func.isRequired,
    prevDue: PropTypes.oneOfType([PropTypes.number, PropTypes.string])
      .isRequired,
    setPrevDue: PropTypes.func.isRequired,
    paidAmount: PropTypes.oneOfType([PropTypes.number, PropTypes.string])
      .isRequired,
    setPaidAmount: PropTypes.func.isRequired,
    overallDiscount: PropTypes.oneOfType([PropTypes.number, PropTypes.string])
      .isRequired,
    setOverallDiscount: PropTypes.func.isRequired,
    transport: PropTypes.oneOfType([PropTypes.number, PropTypes.string])
      .isRequired,
    setTransport: PropTypes.func.isRequired,
    grandTotal: PropTypes.func.isRequired,
  }).isRequired,
};

export default MemoTable;
