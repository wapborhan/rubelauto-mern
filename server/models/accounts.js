const { model, Schema } = require("mongoose");

const accountsSchema = new Schema(
  {
    accountType: { type: String, default: "Bank" },
    name: { type: String },
    code: { type: String },
    acNumber: { type: String },
    bankName: { type: String },
    branchName: { type: String },
    mfsType: { type: String },
    remainingBalance: { type: Number, default: 0 },
  },
  { versionKey: false }
);

const Accounts = model("accounts", accountsSchema);

module.exports = Accounts;
