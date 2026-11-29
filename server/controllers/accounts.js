const Accounts = require("../models/accounts");
const Showroom = require("../models/Showroom");
// var ObjectId = require("mongoose").Types.ObjectId;

exports.allAccounts = async (req, res, next) => {
  try {
    const data = await Accounts.find();
    res.status(200).json({
      success: true,
      status: 200,
      message: `${data.length} Accounts Found`,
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

exports.createAccount = async (req, res, next) => {
  try {
    const {
      accountType = "Bank",
      name,
      code,
      acNumber,
      bankName,
      branchName,
      mfsType,
      remainingBalance = 0,
    } = req.body;

    if (!name || !acNumber) {
      return res.status(400).json({
        success: false,
        status: 400,
        message: "Account name and account number are required.",
      });
    }

    const generatedCode =
      (code && code.trim()) ||
      `${(bankName || accountType || "AC")
        .replace(/[^a-zA-Z0-9]/g, "")
        .toUpperCase()
        .slice(0, 6)}-${String(acNumber).slice(-4)}`;

    const existingAccount = await Accounts.findOne({
      $or: [{ acNumber: String(acNumber).trim() }, { code: generatedCode }],
    });

    if (existingAccount) {
      return res.status(409).json({
        success: false,
        status: 409,
        message: "Account with this number or code already exists.",
      });
    }

    const newAccount = new Accounts({
      accountType,
      name: name.trim(),
      code: generatedCode,
      acNumber: String(acNumber).trim(),
      bankName: (bankName || "").trim(),
      branchName: (branchName || "").trim(),
      mfsType: (mfsType || "").trim(),
      remainingBalance: Number(remainingBalance) || 0,
    });

    const data = await newAccount.save();

    res.status(200).json({
      success: true,
      status: 200,
      message: "Account Created",
      data,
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

exports.transferAmount = async (req, res, next) => {
  const { sendType, receivedType, amount } = req.body;
  try {
    const data = "";

    if (sendType?.groupLabel === "showroom") {
      const filterShowroom = await Showroom.findOne({ name: sendType.name });

      const newBalance =
        parseInt(filterShowroom.remainingBalance) - parseInt(amount);

      filterShowroom.remainingBalance = newBalance;
      await filterShowroom.save();
    } else {
      const paymentAccount = await Accounts.findOne({ code: sendType.code });

      const newBalance =
        parseInt(paymentAccount.remainingBalance) - parseInt(amount);
      paymentAccount.remainingBalance = newBalance;

      await paymentAccount.save();
    }

    if (receivedType?.groupLabel === "showroom") {
      const filterShowroom = await Showroom.findOne({
        name: receivedType.name,
      });

      const newBalance =
        parseInt(filterShowroom.remainingBalance) + parseInt(amount);

      filterShowroom.remainingBalance = newBalance;
      await filterShowroom.save();
    } else {
      const paymentAccount = await Accounts.findOne({
        code: receivedType.code,
      });

      const newBalance =
        parseInt(paymentAccount.remainingBalance) + parseInt(amount);
      paymentAccount.remainingBalance = newBalance;

      await paymentAccount.save();
    }

    res.status(200).json({
      success: true,
      status: 200,
      message: `${data.length} Accounts Found`,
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

// exports.singleLead = async (req, res, next) => {
//   try {
//     const leadId = req.params.id;

//     const cursor = { _id: new ObjectId(leadId) };
//     const data = await Leads.find(cursor);

//     res.status(200).json({
//       success: true,
//       status: 200,
//       message: "Users Found",
//       data: data,
//     });
//   } catch (error) {
//     res.status(500).json({
//       success: false,
//       status: 500,
//       message: error.message,
//       data: {},
//     });
//   }
// };

// exports.updateLead = async (req, res, next) => {
//   try {
//     const leadData = req.body;
//     const id = req.params.id;

//     const { name, coname, nid, address, number, location, media } = leadData;

//     const updatedLead = await Leads.findOneAndUpdate(
//       { _id: new ObjectId(id) },
//       {
//         $set: {
//           name: name,
//           coname: coname,
//           nid: nid,
//           address: address,
//           number: number,
//           location: location,
//           media: media,
//         },
//       },
//       { new: true }
//     );
//     if (!updatedLead) {
//       return res.status(404).send({ message: "Customer not found" });
//     }

//     res.status(200).json({
//       success: true,
//       status: 200,
//       message: "Lead Updated",
//       data: updatedLead,
//     });
//   } catch (error) {
//     res.status(500).json({
//       success: false,
//       status: 500,
//       message: error.message,
//       data: {},
//     });
//   }
// };

// exports.addGuarantor = async (req, res, next) => {
//   try {
//     const leadData = req.body;
//     const id = req.params.id;

//     const query = { _id: new ObjectId(id) };
//     const updateDoc = {
//       $push: { guarantor: leadData },
//     };

//     const data = await Leads.updateOne(query, updateDoc);

//     res.status(200).json({
//       success: true,
//       status: 200,
//       message: "Users Found",
//       data: data,
//     });
//   } catch (error) {
//     res.status(500).json({
//       success: false,
//       status: 500,
//       message: error.message,
//       data: {},
//     });
//   }
// };
