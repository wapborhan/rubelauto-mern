const { model, Schema } = require("mongoose");

const installmentSchema = new Schema(
  {
    cardNo: { type: String },
    showRoom: { type: Schema.Types.ObjectId, ref: "showrooms" },
    date: { type: Date },
    amount: { type: Number },
    voucher: { type: String },
    receiver: { type: String },
    type: { type: String },
    coments: { type: String },
  },
  { versionKey: false }
);

const Installment = model("installment", installmentSchema);

module.exports = Installment;
