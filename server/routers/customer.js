const {
  createCustomer,
  allCustomer,
  cardCustomer,
  seizedCustomer,
  paidCustomer,
  returnCustomer,
  searchCustomerDue,
  updateCustomer,
  approveDocuments,
  docUpdate,
} = require("../controllers/customer");

const router = require("express").Router();

router
  .post("/", createCustomer)
  .get("/all/:status", allCustomer)
  .get("/search/due", searchCustomerDue)
  .get("/:cardNo", cardCustomer)
  .patch("/update/:cardNo", updateCustomer)
  .patch("/approve-documents/:cardNo", approveDocuments)
  .patch("/seized/:cardNo", seizedCustomer)
  .patch("/paid/:cardNo", paidCustomer)
  .patch("/return/:cardNo", returnCustomer);

module.exports = router;
