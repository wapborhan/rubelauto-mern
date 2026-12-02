const mongoose = require("mongoose");
const Accounts = require("../models/accounts");
const Installment = require("../models/Installment");
const Showroom = require("../models/Showroom");

exports.createInstallment = async (req, res, next) => {
  try {
    const installment = req.body;
    const { showRoom, showroom, amount, type } = req.body;
    const targetShowroom = showRoom || showroom;

    const filterShowroom = mongoose.Types.ObjectId.isValid(targetShowroom)
      ? await Showroom.findById(targetShowroom)
      : await Showroom.findOne({ name: targetShowroom });

    if (!filterShowroom) {
      return res.status(404).json({
        success: false,
        status: 404,
        message: "শোরুম পাওয়া যায়নি",
      });
    }

    const startOfDay = new Date(installment.date);
    startOfDay.setHours(0, 0, 0, 0); // 00:00:00.000

    const endOfDay = new Date(installment.date);
    endOfDay.setHours(23, 59, 59, 999); // 23:59:59.999

    const exsistingInstallment = await Installment.findOne({
      voucher: installment.voucher,
      date: {
        $gte: startOfDay,
        $lte: endOfDay,
      },
    });

    console.log(exsistingInstallment);
    console.log(installment.voucher, installment.date);

    if (exsistingInstallment) {
      return res.status(404).json({
        success: false,
        status: 404,
        message: "এই কিস্তি ইতিমধ্যে আছে",
      });
    }

    let cashDue = filterShowroom.cashDue;
    let percentDue = filterShowroom.percentDue;
    let remainingPayment = parseInt(amount); // Initial payment amount

    // Deduct from cashDue and percentDue based on the payment amount
    if (remainingPayment <= cashDue) {
      // Payment is less than or equal to cashDue
      cashDue -= remainingPayment;
      remainingPayment = 0;
    } else {
      // Payment is more than cashDue
      remainingPayment -= cashDue;
      cashDue = 0;

      // Deduct the remaining payment from percentDue
      percentDue -= remainingPayment;
      if (percentDue < 0) percentDue = 0; // Ensure it doesn't go negative
    }

    // Update the showroom's cashDue and percentDue in the database
    filterShowroom.cashDue = cashDue;
    filterShowroom.percentDue = percentDue;
    await filterShowroom.save();

    if (type === "cash") {
      // Update showroom balance
      filterShowroom.remainingBalance += parseInt(amount);
      await filterShowroom.save();
    } else {
      // Update the balance for non-cash types
      const paymentAccount = await Accounts.findOne({ code: type });
      if (paymentAccount) {
        paymentAccount.remainingBalance += parseInt(amount);
        await paymentAccount.save();
      }
    }

    // Save the new installment record
    const newInstallment = new Installment({
      ...installment,
      showRoom: filterShowroom._id,
    });
    const data = await newInstallment.save();

    // const data = "";

    res.status(200).json({
      success: true,
      status: 200,
      message: "সফলভাবে কিস্তি যুক্ত হয়েছে",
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

exports.showInstallment = async (req, res, next) => {
  try {
    const cardno = req.params.id;

    const query = { cardNo: cardno };
    const data = await Installment.find(query).populate("showRoom", "bn_name");

    res.status(200).json({
      success: true,
      status: 200,
      message: "Installments Retrieved",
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
