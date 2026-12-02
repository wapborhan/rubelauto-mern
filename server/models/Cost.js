const { model, Schema } = require("mongoose");

const CostSchema = new Schema(
  {
    date: { type: Date },
    staffEmail: { type: String },
    categories: { type: String },
    showRoom: { type: Schema.Types.ObjectId, ref: "showrooms" },
    description: { type: String },
    amount: { type: Number },
  },
  { versionKey: false }
);

const Cost = model("cost", CostSchema);

module.exports = Cost;
