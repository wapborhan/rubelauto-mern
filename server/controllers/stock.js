const Stocks = require("../models/Stocks");

exports.allStock = async (req, res, next) => {
  try {
    const data = await Stocks.find();

    res.status(200).json({
      success: true,
      status: 200,
      message: `${data.length} Products Found.`,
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

exports.createStock = async (req, res, next) => {
  try {
    const stockData = req.body;
    const { engine, motorNumber, chassis, btyCode } = stockData;

    let duplicateQuery = null;
    if (engine && chassis) {
      duplicateQuery = { engine, chassis };
    } else if (motorNumber && chassis) {
      duplicateQuery = { motorNumber, chassis };
    } else if (chassis) {
      duplicateQuery = { chassis };
    } else if (btyCode) {
      duplicateQuery = { btyCode };
    }

    if (duplicateQuery) {
      const existingProduct = await Stocks.findOne(duplicateQuery);
      if (existingProduct) {
        return res.status(400).json({
          message: "A product with this identification already exists.",
        });
      }
    }
    const newStock = new Stocks(stockData);
    const data = await newStock.save();

    res.status(200).json({
      success: true,
      status: 200,
      message: `${data.length} Products Created.`,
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


