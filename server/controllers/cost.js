const mongoose = require("mongoose");
const Accounts = require("../models/accounts");
const Cost = require("../models/Cost");
const Showroom = require("../models/Showroom");

exports.createCost = async (req, res, next) => {
  const costData = req.body;
  const { amount, showRoom, showroom } = req.body;
  const targetShowroom = showRoom || showroom;
  try {
    let resolvedShowroomId = null;
    if (mongoose.Types.ObjectId.isValid(targetShowroom)) {
      const filterShowroom = await Showroom.findById(targetShowroom);
      if (filterShowroom) {
        resolvedShowroomId = filterShowroom._id;
        filterShowroom.remainingBalance -= parseInt(amount);
        await filterShowroom.save();
      }
    } else if (targetShowroom === "Head Office") {
      const filterAccounts = await Accounts.findOne({ name: targetShowroom });
      if (filterAccounts) {
        filterAccounts.remainingBalance -= parseInt(amount);
        await filterAccounts.save();
      }
    } else if (targetShowroom) {
      const filterShowroom = await Showroom.findOne({ name: targetShowroom });
      if (filterShowroom) {
        resolvedShowroomId = filterShowroom._id;
        filterShowroom.remainingBalance -= parseInt(amount);
        await filterShowroom.save();
      }
    }

    const newCost = new Cost({
      ...costData,
      showRoom: resolvedShowroomId,
    });
    const data = await newCost.save();

    res.status(200).json({
      success: true,
      status: 200,
      message: "Cost Created",
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      status: 500,
      message: error.message,
      data: {},
    });
  }
};

exports.allCost = async (req, res, next) => {
  const { showroom, userType } = req.query;

  try {
    const data =
      userType === "admin" || !showroom || showroom === "Head Office"
        ? await Cost.find().populate("showRoom", "bn_name")
        : await Cost.find({ showRoom: showroom }).populate("showRoom", "bn_name");

    res.status(200).json({
      success: true,
      status: 200,
      message: `${data.length} Cost`,
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      status: 500,
      message: error.message,
      data: {},
    });
  }
};
