//
const Customer = require("../models/Customers");
const Installment = require("../models/Installment");
const Leads = require("../models/Leads");
const Showroom = require("../models/Showroom");
const Stocks = require("../models/Stocks");

const deductStock = async (stockDoc) => {
  if (!stockDoc) return;
  if (stockDoc.quantity > 1) {
    stockDoc.quantity -= 1;
    await stockDoc.save();
  } else {
    await Stocks.findByIdAndDelete(stockDoc._id);
  }
};

exports.createCustomer = async (req, res, next) => {
  try {
    const {
      accountInfo,
      cardno,
      productInfo = {},
      showRoom,
    } = req.body;
    const { leadId, status } = req.query;
    const { engine, stockId, batteryStockId } = productInfo;
    const targetShowroomId = showRoom || req.body.showroomId || null;

    if (status !== "cash" && (await Customer.findOne({ cardno }))) {
      return res.status(409).json("Card No already exists");
    }

    const [stockData, batteryStockData] = await Promise.all([
      stockId ? Stocks.findById(stockId) : Stocks.findOne({ engine }),
      batteryStockId ? Stocks.findById(batteryStockId) : null,
    ]);

    if (!stockData) return res.status(404).json("Stock item not found");
    if (batteryStockId && !batteryStockData) {
      return res.status(404).json("Battery stock item not found");
    }

    const showroomDoc = targetShowroomId
      ? await Showroom.findById(targetShowroomId)
      : null;

    if (showroomDoc) {
      const cashDue =
        (Number(accountInfo?.saleprice) || 0) -
        (Number(accountInfo?.dpamount) || 0);
      const hireDue = Number(accountInfo?.hireprice) || 0;
      showroomDoc.cashDue = (Number(showroomDoc.cashDue) || 0) + cashDue;
      showroomDoc.percentDue = (Number(showroomDoc.percentDue) || 0) + hireDue;
      await showroomDoc.save();
    }

    const savedCustomer = await new Customer({
      ...req.body,
      showRoom: targetShowroomId,
    }).save();
    if (!savedCustomer?._id) {
      return res.status(500).json({
        success: false,
        status: 500,
        message: "Failed to save customer",
        data: {},
      });
    }

    const targetLeadId =
      (leadId && leadId !== "undefined" ? leadId : null) ||
      req.body.leadsId ||
      req.body.customerInfo?._id;

    await Promise.all([
      deductStock(stockData),
      deductStock(batteryStockData),
      targetLeadId ? Leads.findByIdAndDelete(targetLeadId) : null,
    ]);

    res.status(200).json({
      success: true,
      status: 200,
      message: "Customer Created and Lead Deleted",
      data: savedCustomer,
    });
  } catch (error) {
    res
      .status(500)
      .json({ success: false, status: 500, message: error.message, data: {} });
  }
};

exports.allCustomer = async (req, res, next) => {
  try {
    const cusData = req.params.status;
    const { showroom, userType } = req.query;
    let cursor;
    console.log(showroom, cusData, userType);

    const statusFilter =
      cusData === "documents"
        ? { "cardStatus.type": "paid", "cardStatus.docApproved": true }
        : cusData === "paid"
          ? { "cardStatus.type": "paid", "cardStatus.docApproved": { $ne: true } }
          : { "cardStatus.type": cusData };

    if (userType === "admin" || !showroom || showroom === "Head Office") {
      cursor = statusFilter;
    } else {
      cursor = { ...statusFilter, showRoom: showroom };
    }

    const customers = await Customer.find(cursor).populate(
      "showRoom",
      "bn_name",
    );

    // Initialize an array to hold the updated customer data with installment information
    const updatedCustomerData = [];

    // Fetch installment data for each customer based on cardno
    for (let customer of customers) {
      const customerInstallments = await Installment.find({
        cardNo: customer.cardno,
      });
      let totalInstallmentAmount = 0;
      if (customerInstallments.length > 0) {
        totalInstallmentAmount = customerInstallments.reduce(
          (sum, installment) => {
            // Ensure the amount is a number before adding
            return sum + (parseFloat(installment.amount) || 0);
          },
          0,
        );
      }
      // Add the installment data to the customer object
      updatedCustomerData.push({
        ...customer.toObject(),
        accountInfo: {
          ...customer.accountInfo,
          totalInstallmentAmount,
        },
        installments: customerInstallments,
        paidInstallmentCount: customerInstallments.length,
      });
    }

    res.status(200).json({
      success: true,
      status: 200,
      message: "All Customer",
      data: updatedCustomerData,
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

exports.searchCustomerDue = async (req, res, next) => {
  try {
    const { q = "", showroom, userType } = req.query;
    const trimmed = q.trim();
    if (!trimmed) {
      return res.status(200).json({
        success: true,
        status: 200,
        message: "Search query required",
        data: [],
      });
    }

    const escaped = trimmed.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const regex = new RegExp(escaped, "i");

    const filter = {
      $or: [
        { cardno: regex },
        { "customerInfo.number": regex },
        { "productInfo.engine": regex },
        { "productInfo.motorNumber": regex },
        { "productInfo.chassis": regex },
      ],
    };

    if (userType !== "admin" && showroom && showroom !== "Head Office") {
      filter.showRoom = showroom;
    }

    const customers = await Customer.find(filter)
      .populate("showRoom", "bn_name")
      .limit(20);

    const results = await Promise.all(
      customers.map(async (customer) => {
        const installments = await Installment.find({
          cardNo: customer.cardno,
        }).sort({ date: -1 });
        const totalInstallmentAmount = installments.reduce(
          (sum, item) => sum + (parseFloat(item.amount) || 0),
          0,
        );
        return {
          ...customer.toObject(),
          accountInfo: {
            ...customer.accountInfo,
            totalInstallmentAmount,
          },
          installments,
          paidInstallmentCount: installments.length,
        };
      }),
    );

    res.status(200).json({
      success: true,
      status: 200,
      message: `${results.length} Customer(s) Found`,
      data: results,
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

exports.searchCustomerDue = async (req, res, next) => {
  try {
    const { q = "", showroom, userType } = req.query;
    const trimmed = q.trim();
    if (!trimmed) {
      return res.status(200).json({
        success: true,
        status: 200,
        message: "Search query required",
        data: [],
      });
    }

    const escaped = trimmed.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const regex = new RegExp(escaped, "i");

    const filter = {
      $or: [
        { cardno: regex },
        { "customerInfo.number": regex },
        { "productInfo.engine": regex },
        { "productInfo.motorNumber": regex },
        { "productInfo.chassis": regex },
      ],
    };

    if (userType !== "admin" && showroom && showroom !== "Head Office") {
      filter.showRoom = showroom;
    }

    const customers = await Customer.find(filter)
      .populate("showRoom", "bn_name")
      .limit(20);

    const results = await Promise.all(
      customers.map(async (customer) => {
        const installments = await Installment.find({
          cardNo: customer.cardno,
        }).sort({ date: -1 });
        const totalInstallmentAmount = installments.reduce(
          (sum, item) => sum + (parseFloat(item.amount) || 0),
          0,
        );
        return {
          ...customer.toObject(),
          accountInfo: {
            ...customer.accountInfo,
            totalInstallmentAmount,
          },
          installments,
          paidInstallmentCount: installments.length,
        };
      }),
    );

    res.status(200).json({
      success: true,
      status: 200,
      message: `${results.length} Customer(s) Found`,
      data: results,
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

exports.searchCustomerDue = async (req, res, next) => {
  try {
    const { q = "", showroom, userType } = req.query;
    const trimmed = q.trim();
    if (!trimmed) {
      return res.status(200).json({
        success: true,
        status: 200,
        message: "Search query required",
        data: [],
      });
    }

    const escaped = trimmed.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const regex = new RegExp(escaped, "i");

    const filter = {
      $or: [
        { cardno: regex },
        { "customerInfo.number": regex },
        { "productInfo.engine": regex },
        { "productInfo.motorNumber": regex },
        { "productInfo.chassis": regex },
      ],
    };

    if (userType !== "admin" && showroom && showroom !== "Head Office") {
      filter.showRoom = showroom;
    }

    const customers = await Customer.find(filter)
      .populate("showRoom", "bn_name")
      .limit(20);

    const results = await Promise.all(
      customers.map(async (customer) => {
        const installments = await Installment.find({
          cardNo: customer.cardno,
        }).sort({ date: -1 });
        const totalInstallmentAmount = installments.reduce(
          (sum, item) => sum + (parseFloat(item.amount) || 0),
          0,
        );
        return {
          ...customer.toObject(),
          accountInfo: {
            ...customer.accountInfo,
            totalInstallmentAmount,
          },
          installments,
          paidInstallmentCount: installments.length,
        };
      }),
    );

    res.status(200).json({
      success: true,
      status: 200,
      message: `${results.length} Customer(s) Found`,
      data: results,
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

exports.returnCustomer = async (req, res, next) => {
  try {
    const { cardNo } = req.params;
    const {
      returnDate,
      returnReason = "",
      refundAmount = 0,
      deductionAmount = 0,
      restockProduct = true,
      staff = "",
    } = req.body;

    const customer = await Customer.findOne({ cardno: cardNo });
    if (!customer) {
      return res.status(404).json({
        success: false,
        status: 404,
        message: "কাস্টমার পাওয়া যায়নি",
      });
    }

    if (customer.cardStatus?.type === "return") {
      return res.status(400).json({
        success: false,
        status: 400,
        message: "এই বিক্রি ইতিমধ্যে ফেরত নেওয়া হয়েছে",
      });
    }

    const parsedRefund = Math.max(0, Number(refundAmount) || 0);
    const parsedDeduction = Math.max(0, Number(deductionAmount) || 0);
    const effectiveDate = returnDate ? new Date(returnDate) : new Date();

    const [showroomDoc, installments] = await Promise.all([
      customer.showRoom ? Showroom.findById(customer.showRoom) : null,
      Installment.find({ cardNo }),
    ]);

    if (showroomDoc) {
      const totalPaidInstallments = installments.reduce(
        (sum, item) => sum + (parseFloat(item.amount) || 0),
        0,
      );
      const origCashDue = Math.max(
        0,
        (Number(customer.accountInfo?.saleprice) || 0) -
          (Number(customer.accountInfo?.dpamount) || 0),
      );
      const origPercentDue = Math.max(
        0,
        Number(customer.accountInfo?.hireprice) || 0,
      );
      const remainingCashDue = Math.max(0, origCashDue - totalPaidInstallments);
      const remainingPercentDue = Math.max(
        0,
        origPercentDue - Math.max(0, totalPaidInstallments - origCashDue),
      );

      showroomDoc.cashDue = Math.max(
        0,
        (Number(showroomDoc.cashDue) || 0) - remainingCashDue,
      );
      showroomDoc.percentDue = Math.max(
        0,
        (Number(showroomDoc.percentDue) || 0) - remainingPercentDue,
      );
      if (parsedRefund > 0) {
        showroomDoc.remainingBalance =
          (Number(showroomDoc.remainingBalance) || 0) - parsedRefund;
      }
      await showroomDoc.save();
    }

    if (restockProduct && customer.productInfo) {
      const p = customer.productInfo;
      const existingFilter = p.engine
        ? { engine: p.engine }
        : p.chassis
          ? { chassis: p.chassis }
          : null;
      const existingStock = existingFilter
        ? await Stocks.findOne(existingFilter)
        : null;

      if (existingStock) {
        existingStock.quantity = (Number(existingStock.quantity) || 0) + 1;
        await existingStock.save();
      } else {
        await new Stocks({
          stockStatus: "in-stock",
          receivedDate: effectiveDate,
          modelName: p.models || "",
          engine: p.engine || "",
          motorNumber: p.motorNumber || "",
          chassis: p.chassis || "",
          color: p.color || "",
          quantity: 1,
          ampereAh: p.ampereAh || "",
          voltage: p.voltage || "",
          btyCode: p.btyCode || "",
          categories: p.type || "",
          stock: p.typeCode || "",
          showroomName: showroomDoc?.name || "",
          showroomCode: showroomDoc?.code || "",
        }).save();
      }
    }

    const updatedCustomer = await Customer.findOneAndUpdate(
      { cardno: cardNo },
      {
        $set: {
          "cardStatus.type": "return",
          "cardStatus.returnDate": effectiveDate,
          "cardStatus.returnReason": returnReason,
          "cardStatus.refundAmount": parsedRefund,
          "cardStatus.deductionAmount": parsedDeduction,
          "cardStatus.restockProduct": Boolean(restockProduct),
          "cardStatus.staff": staff,
          "cardStatus.coments": returnReason,
        },
      },
      { new: true },
    ).populate("showRoom", "bn_name");

    res.status(200).json({
      success: true,
      status: 200,
      message: "বিক্রয় ফেরত সফলভাবে সম্পন্ন হয়েছে",
      data: updatedCustomer,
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

exports.updateCustomer = async (req, res, next) => {
  try {
    const { cardNo } = req.params;
    const { saledate, productCond, customerInfo, accountInfo, userType } =
      req.body;

    if (userType !== "admin") {
      return res.status(403).json({
        success: false,
        status: 403,
        message: "শুধুমাত্র অ্যাডমিন কাস্টমারের তথ্য এডিট করতে পারবেন",
      });
    }

    const existing = await Customer.findOne({ cardno: cardNo });
    if (!existing) {
      return res.status(404).json({
        success: false,
        status: 404,
        message: "কাস্টমার পাওয়া যায়নি",
      });
    }

    if (existing.cardStatus?.type !== "running") {
      return res.status(400).json({
        success: false,
        status: 400,
        message: "শুধুমাত্র চলতি (running) কাস্টমারের তথ্য এডিট করা যাবে",
      });
    }

    const mergedCustomerInfo = customerInfo
      ? { ...existing.customerInfo?.toObject?.(), ...existing.customerInfo, ...customerInfo }
      : existing.customerInfo;

    const mergedAccountInfo = accountInfo
      ? { ...existing.accountInfo?.toObject?.(), ...existing.accountInfo, ...accountInfo }
      : existing.accountInfo;

    if (existing.showRoom && accountInfo) {
      const showroomDoc = await Showroom.findById(existing.showRoom);
      if (showroomDoc) {
        const oldCashDue =
          (Number(existing.accountInfo?.saleprice) || 0) -
          (Number(existing.accountInfo?.dpamount) || 0);
        const newCashDue =
          (Number(mergedAccountInfo?.saleprice) || 0) -
          (Number(mergedAccountInfo?.dpamount) || 0);
        const oldHireDue = Number(existing.accountInfo?.hireprice) || 0;
        const newHireDue = Number(mergedAccountInfo?.hireprice) || 0;

        showroomDoc.cashDue = Math.max(
          0,
          (Number(showroomDoc.cashDue) || 0) + (newCashDue - oldCashDue),
        );
        showroomDoc.percentDue = Math.max(
          0,
          (Number(showroomDoc.percentDue) || 0) + (newHireDue - oldHireDue),
        );
        await showroomDoc.save();
      }
    }

    const updatedCustomer = await Customer.findOneAndUpdate(
      { cardno: cardNo },
      {
        $set: {
          ...(saledate !== undefined ? { saledate } : {}),
          ...(productCond !== undefined ? { productCond } : {}),
          customerInfo: mergedCustomerInfo,
          accountInfo: mergedAccountInfo,
        },
      },
      { new: true },
    ).populate("showRoom", "bn_name");

    res.status(200).json({
      success: true,
      status: 200,
      message: "কাস্টমার তথ্য সফলভাবে আপডেট হয়েছে",
      data: updatedCustomer,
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

exports.approveDocuments = async (req, res, next) => {
  try {
    const { cardNo } = req.params;
    const { userType, staff = "Admin" } = req.body;

    if (userType !== "admin") {
      return res.status(403).json({
        success: false,
        status: 403,
        message: "শুধুমাত্র অ্যাডমিন ডকুমেন্টস অনুমোদন করতে পারবেন",
      });
    }

    const existing = await Customer.findOne({ cardno: cardNo });
    if (!existing) {
      return res.status(404).json({
        success: false,
        status: 404,
        message: "কাস্টমার পাওয়া যায়নি",
      });
    }

    if (existing.cardStatus?.type !== "paid") {
      return res.status(400).json({
        success: false,
        status: 400,
        message: "শুধুমাত্র পরিশোধিত (paid) কাস্টমার অনুমোদন করা যাবে",
      });
    }

    const updatedCustomer = await Customer.findOneAndUpdate(
      { cardno: cardNo },
      {
        $set: {
          "cardStatus.docApproved": true,
          "cardStatus.docApprovedBy": staff,
          "cardStatus.docApprovedDate": new Date(),
          "cardStatus.docStatus": existing.cardStatus?.docStatus || "pending",
        },
      },
      { new: true },
    ).populate("showRoom", "bn_name");

    res.status(200).json({
      success: true,
      status: 200,
      message: "ডকুমেন্টসের জন্য অনুমোদিত হয়েছে",
      data: updatedCustomer,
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




exports.searchCustomerDue = async (req, res, next) => {
  try {
    const { q = "", showroom, userType } = req.query;
    const trimmed = q.trim();
    if (!trimmed) {
      return res.status(200).json({
        success: true,
        status: 200,
        message: "Search query required",
        data: [],
      });
    }

    const escaped = trimmed.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const regex = new RegExp(escaped, "i");

    const filter = {
      $or: [
        { cardno: regex },
        { "customerInfo.number": regex },
        { "productInfo.engine": regex },
        { "productInfo.motorNumber": regex },
        { "productInfo.chassis": regex },
      ],
    };

    if (userType !== "admin" && showroom && showroom !== "Head Office") {
      filter.showRoom = showroom;
    }

    const customers = await Customer.find(filter)
      .populate("showRoom", "bn_name")
      .limit(20);

    const results = await Promise.all(
      customers.map(async (customer) => {
        const installments = await Installment.find({
          cardNo: customer.cardno,
        }).sort({ date: -1 });
        const totalInstallmentAmount = installments.reduce(
          (sum, item) => sum + (parseFloat(item.amount) || 0),
          0,
        );
        return {
          ...customer.toObject(),
          accountInfo: {
            ...customer.accountInfo,
            totalInstallmentAmount,
          },
          installments,
          paidInstallmentCount: installments.length,
        };
      }),
    );

    res.status(200).json({
      success: true,
      status: 200,
      message: `${results.length} Customer(s) Found`,
      data: results,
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

exports.cardCustomer = async (req, res, next) => {
  try {
    const cusData = req.params.cardNo;

    const cursor = { cardno: cusData };
    const data = await Customer.findOne(cursor).populate("showRoom", "bn_name");

    res.status(200).json({
      success: true,
      status: 200,
      message: "Leads Created",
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

exports.searchCustomerDue = async (req, res, next) => {
  try {
    const { q = "", showroom, userType } = req.query;
    const trimmed = q.trim();
    if (!trimmed) {
      return res.status(200).json({
        success: true,
        status: 200,
        message: "Search query required",
        data: [],
      });
    }

    const escaped = trimmed.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const regex = new RegExp(escaped, "i");

    const filter = {
      $or: [
        { cardno: regex },
        { "customerInfo.number": regex },
        { "productInfo.engine": regex },
        { "productInfo.motorNumber": regex },
        { "productInfo.chassis": regex },
      ],
    };

    if (userType !== "admin" && showroom && showroom !== "Head Office") {
      filter.showRoom = showroom;
    }

    const customers = await Customer.find(filter)
      .populate("showRoom", "bn_name")
      .limit(20);

    const results = await Promise.all(
      customers.map(async (customer) => {
        const installments = await Installment.find({
          cardNo: customer.cardno,
        }).sort({ date: -1 });
        const totalInstallmentAmount = installments.reduce(
          (sum, item) => sum + (parseFloat(item.amount) || 0),
          0,
        );
        return {
          ...customer.toObject(),
          accountInfo: {
            ...customer.accountInfo,
            totalInstallmentAmount,
          },
          installments,
          paidInstallmentCount: installments.length,
        };
      }),
    );

    res.status(200).json({
      success: true,
      status: 200,
      message: `${results.length} Customer(s) Found`,
      data: results,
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




exports.searchCustomerDue = async (req, res, next) => {
  try {
    const { q = "", showroom, userType } = req.query;
    const trimmed = q.trim();
    if (!trimmed) {
      return res.status(200).json({
        success: true,
        status: 200,
        message: "Search query required",
        data: [],
      });
    }

    const escaped = trimmed.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const regex = new RegExp(escaped, "i");

    const filter = {
      $or: [
        { cardno: regex },
        { "customerInfo.number": regex },
        { "productInfo.engine": regex },
        { "productInfo.motorNumber": regex },
        { "productInfo.chassis": regex },
      ],
    };

    if (userType !== "admin" && showroom && showroom !== "Head Office") {
      filter.showRoom = showroom;
    }

    const customers = await Customer.find(filter)
      .populate("showRoom", "bn_name")
      .limit(20);

    const results = await Promise.all(
      customers.map(async (customer) => {
        const installments = await Installment.find({
          cardNo: customer.cardno,
        }).sort({ date: -1 });
        const totalInstallmentAmount = installments.reduce(
          (sum, item) => sum + (parseFloat(item.amount) || 0),
          0,
        );
        return {
          ...customer.toObject(),
          accountInfo: {
            ...customer.accountInfo,
            totalInstallmentAmount,
          },
          installments,
          paidInstallmentCount: installments.length,
        };
      }),
    );

    res.status(200).json({
      success: true,
      status: 200,
      message: `${results.length} Customer(s) Found`,
      data: results,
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

exports.seizedCustomer = async (req, res, next) => {
  try {
    const seizedData = req.body;
    const { cardNo } = req.params;

    const { type, date, staff, seizedCost, coments } = seizedData;
    // if (!type || !date || !staff || !seizedCost || !comments) {
    //   return res.status(400).send({ message: "All fields are required" });
    // }

    console.log(seizedData);

    // Find the user by username and update their links field
    const updatedUser = await Customer.findOneAndUpdate(
      { cardno: cardNo },
      {
        $set: {
          "cardStatus.type": type,
          "cardStatus.seizedDate": date,
          "cardStatus.staff": staff,
          "cardStatus.seizedCost": seizedCost,
          "cardStatus.coments": coments,
        },
      },
      { new: true },
    );
    if (!updatedUser) {
      return res.status(404).send({ message: "Customer not found" });
    }

    res.status(200).json({
      success: true,
      status: 200,
      message: "Leads Created",
      data: updatedUser,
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

exports.searchCustomerDue = async (req, res, next) => {
  try {
    const { q = "", showroom, userType } = req.query;
    const trimmed = q.trim();
    if (!trimmed) {
      return res.status(200).json({
        success: true,
        status: 200,
        message: "Search query required",
        data: [],
      });
    }

    const escaped = trimmed.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const regex = new RegExp(escaped, "i");

    const filter = {
      $or: [
        { cardno: regex },
        { "customerInfo.number": regex },
        { "productInfo.engine": regex },
        { "productInfo.motorNumber": regex },
        { "productInfo.chassis": regex },
      ],
    };

    if (userType !== "admin" && showroom && showroom !== "Head Office") {
      filter.showRoom = showroom;
    }

    const customers = await Customer.find(filter)
      .populate("showRoom", "bn_name")
      .limit(20);

    const results = await Promise.all(
      customers.map(async (customer) => {
        const installments = await Installment.find({
          cardNo: customer.cardno,
        }).sort({ date: -1 });
        const totalInstallmentAmount = installments.reduce(
          (sum, item) => sum + (parseFloat(item.amount) || 0),
          0,
        );
        return {
          ...customer.toObject(),
          accountInfo: {
            ...customer.accountInfo,
            totalInstallmentAmount,
          },
          installments,
          paidInstallmentCount: installments.length,
        };
      }),
    );

    res.status(200).json({
      success: true,
      status: 200,
      message: `${results.length} Customer(s) Found`,
      data: results,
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




exports.searchCustomerDue = async (req, res, next) => {
  try {
    const { q = "", showroom, userType } = req.query;
    const trimmed = q.trim();
    if (!trimmed) {
      return res.status(200).json({
        success: true,
        status: 200,
        message: "Search query required",
        data: [],
      });
    }

    const escaped = trimmed.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const regex = new RegExp(escaped, "i");

    const filter = {
      $or: [
        { cardno: regex },
        { "customerInfo.number": regex },
        { "productInfo.engine": regex },
        { "productInfo.motorNumber": regex },
        { "productInfo.chassis": regex },
      ],
    };

    if (userType !== "admin" && showroom && showroom !== "Head Office") {
      filter.showRoom = showroom;
    }

    const customers = await Customer.find(filter)
      .populate("showRoom", "bn_name")
      .limit(20);

    const results = await Promise.all(
      customers.map(async (customer) => {
        const installments = await Installment.find({
          cardNo: customer.cardno,
        }).sort({ date: -1 });
        const totalInstallmentAmount = installments.reduce(
          (sum, item) => sum + (parseFloat(item.amount) || 0),
          0,
        );
        return {
          ...customer.toObject(),
          accountInfo: {
            ...customer.accountInfo,
            totalInstallmentAmount,
          },
          installments,
          paidInstallmentCount: installments.length,
        };
      }),
    );

    res.status(200).json({
      success: true,
      status: 200,
      message: `${results.length} Customer(s) Found`,
      data: results,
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

exports.paidCustomer = async (req, res, next) => {
  const paidData = req.body;
  const { cardNo } = req.params;

  const { paidDate, staff, type, coments } = paidData;

  try {
    const updatedUser = await Customer.findOneAndUpdate(
      { cardno: cardNo },
      {
        $set: {
          "cardStatus.type": type,
          "cardStatus.paidDate": paidDate,
          "cardStatus.staff": staff,
          "cardStatus.coments": coments,
        },
      },
      { new: true },
    );
    if (!updatedUser) {
      return res.status(404).send({ message: "Customer not found" });
    }

    res.status(200).json({
      success: true,
      status: 200,
      message: "Leads Created",
      data: updatedUser,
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

exports.searchCustomerDue = async (req, res, next) => {
  try {
    const { q = "", showroom, userType } = req.query;
    const trimmed = q.trim();
    if (!trimmed) {
      return res.status(200).json({
        success: true,
        status: 200,
        message: "Search query required",
        data: [],
      });
    }

    const escaped = trimmed.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const regex = new RegExp(escaped, "i");

    const filter = {
      $or: [
        { cardno: regex },
        { "customerInfo.number": regex },
        { "productInfo.engine": regex },
        { "productInfo.motorNumber": regex },
        { "productInfo.chassis": regex },
      ],
    };

    if (userType !== "admin" && showroom && showroom !== "Head Office") {
      filter.showRoom = showroom;
    }

    const customers = await Customer.find(filter)
      .populate("showRoom", "bn_name")
      .limit(20);

    const results = await Promise.all(
      customers.map(async (customer) => {
        const installments = await Installment.find({
          cardNo: customer.cardno,
        }).sort({ date: -1 });
        const totalInstallmentAmount = installments.reduce(
          (sum, item) => sum + (parseFloat(item.amount) || 0),
          0,
        );
        return {
          ...customer.toObject(),
          accountInfo: {
            ...customer.accountInfo,
            totalInstallmentAmount,
          },
          installments,
          paidInstallmentCount: installments.length,
        };
      }),
    );

    res.status(200).json({
      success: true,
      status: 200,
      message: `${results.length} Customer(s) Found`,
      data: results,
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




exports.searchCustomerDue = async (req, res, next) => {
  try {
    const { q = "", showroom, userType } = req.query;
    const trimmed = q.trim();
    if (!trimmed) {
      return res.status(200).json({
        success: true,
        status: 200,
        message: "Search query required",
        data: [],
      });
    }

    const escaped = trimmed.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const regex = new RegExp(escaped, "i");

    const filter = {
      $or: [
        { cardno: regex },
        { "customerInfo.number": regex },
        { "productInfo.engine": regex },
        { "productInfo.motorNumber": regex },
        { "productInfo.chassis": regex },
      ],
    };

    if (userType !== "admin" && showroom && showroom !== "Head Office") {
      filter.showRoom = showroom;
    }

    const customers = await Customer.find(filter)
      .populate("showRoom", "bn_name")
      .limit(20);

    const results = await Promise.all(
      customers.map(async (customer) => {
        const installments = await Installment.find({
          cardNo: customer.cardno,
        }).sort({ date: -1 });
        const totalInstallmentAmount = installments.reduce(
          (sum, item) => sum + (parseFloat(item.amount) || 0),
          0,
        );
        return {
          ...customer.toObject(),
          accountInfo: {
            ...customer.accountInfo,
            totalInstallmentAmount,
          },
          installments,
          paidInstallmentCount: installments.length,
        };
      }),
    );

    res.status(200).json({
      success: true,
      status: 200,
      message: `${results.length} Customer(s) Found`,
      data: results,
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

exports.docUpdate = async (req, res, next) => {
  const paidData = req.body;
  const { cardNo } = req.params;

  const { staff, docStatus, docDate } = paidData;
  try {
    const updatedUser = await Customer.findOneAndUpdate(
      { cardno: cardNo },
      {
        $set: {
          "cardStatus.staff": staff,
          "cardStatus.docStatus": docStatus,
          "cardStatus.docDate": docDate,
        },
      },
      { new: true },
    );
    if (!updatedUser) {
      return res.status(404).send({ message: "Customer not found" });
    }
    res.status(200).json({
      success: true,
      status: 200,
      message: "Leads Created",
      data: updatedUser,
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

exports.searchCustomerDue = async (req, res, next) => {
  try {
    const { q = "", showroom, userType } = req.query;
    const trimmed = q.trim();
    if (!trimmed) {
      return res.status(200).json({
        success: true,
        status: 200,
        message: "Search query required",
        data: [],
      });
    }

    const escaped = trimmed.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const regex = new RegExp(escaped, "i");

    const filter = {
      $or: [
        { cardno: regex },
        { "customerInfo.number": regex },
        { "productInfo.engine": regex },
        { "productInfo.motorNumber": regex },
        { "productInfo.chassis": regex },
      ],
    };

    if (userType !== "admin" && showroom && showroom !== "Head Office") {
      filter.showRoom = showroom;
    }

    const customers = await Customer.find(filter)
      .populate("showRoom", "bn_name")
      .limit(20);

    const results = await Promise.all(
      customers.map(async (customer) => {
        const installments = await Installment.find({
          cardNo: customer.cardno,
        }).sort({ date: -1 });
        const totalInstallmentAmount = installments.reduce(
          (sum, item) => sum + (parseFloat(item.amount) || 0),
          0,
        );
        return {
          ...customer.toObject(),
          accountInfo: {
            ...customer.accountInfo,
            totalInstallmentAmount,
          },
          installments,
          paidInstallmentCount: installments.length,
        };
      }),
    );

    res.status(200).json({
      success: true,
      status: 200,
      message: `${results.length} Customer(s) Found`,
      data: results,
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




exports.searchCustomerDue = async (req, res, next) => {
  try {
    const { q = "", showroom, userType } = req.query;
    const trimmed = q.trim();
    if (!trimmed) {
      return res.status(200).json({
        success: true,
        status: 200,
        message: "Search query required",
        data: [],
      });
    }

    const escaped = trimmed.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const regex = new RegExp(escaped, "i");

    const filter = {
      $or: [
        { cardno: regex },
        { "customerInfo.number": regex },
        { "productInfo.engine": regex },
        { "productInfo.motorNumber": regex },
        { "productInfo.chassis": regex },
      ],
    };

    if (userType !== "admin" && showroom && showroom !== "Head Office") {
      filter.showRoom = showroom;
    }

    const customers = await Customer.find(filter)
      .populate("showRoom", "bn_name")
      .limit(20);

    const results = await Promise.all(
      customers.map(async (customer) => {
        const installments = await Installment.find({
          cardNo: customer.cardno,
        }).sort({ date: -1 });
        const totalInstallmentAmount = installments.reduce(
          (sum, item) => sum + (parseFloat(item.amount) || 0),
          0,
        );
        return {
          ...customer.toObject(),
          accountInfo: {
            ...customer.accountInfo,
            totalInstallmentAmount,
          },
          installments,
          paidInstallmentCount: installments.length,
        };
      }),
    );

    res.status(200).json({
      success: true,
      status: 200,
      message: `${results.length} Customer(s) Found`,
      data: results,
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
