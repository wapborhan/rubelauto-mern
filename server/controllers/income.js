const mongoose = require("mongoose");
const Accounts = require("../models/accounts");
const Income = require("../models/Income");
const Showroom = require("../models/Showroom");

exports.createIncome = async (req, res, next) => {
  const incomeData = req.body;
  const { amount, showRoom, showroom } = req.body;
  const targetShowroom = showRoom || showroom;
  try {
    let resolvedShowroomId = null;
    if (mongoose.Types.ObjectId.isValid(targetShowroom)) {
      const filterShowroom = await Showroom.findById(targetShowroom);
      if (filterShowroom) {
        resolvedShowroomId = filterShowroom._id;
        filterShowroom.remainingBalance += parseInt(amount);
        await filterShowroom.save();
      }
    } else if (targetShowroom === "Head Office") {
      const filterAccounts = await Accounts.findOne({ name: targetShowroom });
      if (filterAccounts) {
        filterAccounts.remainingBalance += parseInt(amount);
        await filterAccounts.save();
      }
    } else if (targetShowroom) {
      const filterShowroom = await Showroom.findOne({ name: targetShowroom });
      if (filterShowroom) {
        resolvedShowroomId = filterShowroom._id;
        filterShowroom.remainingBalance += parseInt(amount);
        await filterShowroom.save();
      }
    }

    const newIncome = new Income({
      ...incomeData,
      showRoom: resolvedShowroomId,
    });
    const data = await newIncome.save();
    // const data = "";

    res.status(200).json({
      success: true,
      status: 200,
      message: "Income Created",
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

exports.allIncome = async (req, res, next) => {
  const { showroom, userType } = req.query;

  try {
    const data =
      userType === "admin" || !showroom || showroom === "Head Office"
        ? await Income.find().populate("showRoom", "bn_name")
        : await Income.find({ showRoom: showroom }).populate("showRoom", "bn_name");

    res.status(200).json({
      success: true,
      status: 200,
      message: `${data.length} Income`,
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
