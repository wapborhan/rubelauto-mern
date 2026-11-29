const {
  createShowroom,
  allShowroom,
  singleShowroom,
  updateShowroom,
} = require("../controllers/showroom");

const router = require("express").Router();

router
  .get("/", allShowroom)
  .get("/:id", singleShowroom)
  .post("/", createShowroom)
  .patch("/:id", updateShowroom);

module.exports = router;
