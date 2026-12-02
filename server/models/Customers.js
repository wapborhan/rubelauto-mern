const { model, Schema, mongoose } = require("mongoose");

const customerSchema = new Schema(
  {
    saleStatus: { type: String },
    saledate: { type: Date },
    productCond: { type: String },
    cardno: { type: String },
    showRoom: { type: Schema.Types.ObjectId, ref: "showrooms" },
    cardStatus: { type: Object },
    customerInfo: {
      name: { type: String },
      coname: { type: String },
      nid: { type: String },
      address: { type: Object },
      number: { type: String },
      location: { type: String },
      media: { type: String },
      guarantor: { type: Array },
    },
    productInfo: {
      type: { type: String },
      typeCode: { type: String },
      models: { type: String },
      engine: { type: String },
      motorNumber: { type: String },
      chassis: { type: String },
      color: { type: String },
      btyCode: { type: String },
      ampereAh: { type: String },
      voltage: { type: String },
      batteryType: { type: String },
      batteryModel: { type: String },
    },
    accountInfo: {
      saleprice: { type: Number },
      dpamount: { type: Number },
      term: { type: Number },
      percentage: { type: Number },
      insdate: { type: Date },
      hireprice: { type: Number },
      insamount: { type: Number },
      conddate: { type: Date },
      condamount: { type: Number },
      agrefee: { type: Number },
    },
  },
  { versionKey: false },
);

const CustomerModel = model("customers", customerSchema);

module.exports = CustomerModel;
