const {
  allAccounts,
  createAccount,
  transferAmount,
} = require("../controllers/accounts");

const router = require("express").Router();

router
  .get("/all", allAccounts)
  .post("/", createAccount)
  .post("/transfer", transferAmount);

module.exports = router;
