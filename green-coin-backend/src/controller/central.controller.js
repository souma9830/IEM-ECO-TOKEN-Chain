const mongoose = require('mongoose');
const userModel = require('../models/user.model.js');
const dustbinModel = require('../models/dustbin.model.js');
const wasteLogModel = require('../models/waste.model.js');
const panchayatModel = require('../models/panchayat.model.js');

async function getOverallStats(req, res) {
  try {
    const totalPanchayats = await panchayatModel.countDocuments();
    const totalUsers = await userModel.countDocuments({ role: "user" });
    const totalDustbins = await dustbinModel.countDocuments();
    
    const wasteResult = await wasteLogModel.aggregate([
      {
        $group: {
          _id: null,
          totalWeight: { $sum: "$weight" }
        }
      }
    ]);
    const totalWasteGram = wasteResult.length > 0 ? wasteResult[0].totalWeight : 0;
    
    // To calculate GreenCoin, we can sum the points of all users
    const pointsResult = await userModel.aggregate([
      {
        $group: {
          _id: null,
          totalPoints: { $sum: "$points" }
        }
      }
    ]);
    const totalGreenCoin = pointsResult.length > 0 ? pointsResult[0].totalPoints : 0;

    res.status(200).json({
      success: true,
      data: {
        totalPanchayats,
        totalUsers,
        totalDustbins,
        totalWasteGram,
        totalGreenCoin
      }
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: "Server error",
      error: err.message
    });
  }
}

async function getAllPanchayats(req, res) {
  try {
    const panchayats = await panchayatModel.find();
    res.status(200).json({
      success: true,
      panchayats
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: "Server error",
      error: err.message
    });
  }
}

async function createPanchayat(req, res) {
  try {
    const { name, region, contactEmail, location } = req.body;
    if (!name) {
      return res.status(400).json({ success: false, message: "Panchayat name is required" });
    }
    const existing = await panchayatModel.findOne({ name });
    if (existing) {
      return res.status(400).json({ success: false, message: "Panchayat name already exists" });
    }
    const panchayat = new panchayatModel({ name, region, contactEmail, location });
    await panchayat.save();
    res.status(201).json({ success: true, message: "Panchayat registered successfully", panchayat });
  } catch (err) {
    res.status(500).json({ success: false, message: "Server error", error: err.message });
  }
}

async function getPanchayatDetails(req, res) {
  try {
    const { id } = req.params;
    const panchayat = await panchayatModel.findById(id);
    if (!panchayat) {
      return res.status(404).json({ success: false, message: "Panchayat not found" });
    }

    const totalUsers = await userModel.countDocuments({ role: "user", panchayat: id });
    const users = await userModel.find({ role: "user", panchayat: id }).select("-password");
    const dustbins = await dustbinModel.find({ panchayat: id });
    const totalDustbins = dustbins.length;
    const activeDustbins = dustbins.filter(b => b.status !== 'offline').length;
    
    const dustbinIds = dustbins.map(b => b._id);

    const wasteResult = await wasteLogModel.aggregate([
      { $match: { dustbinId: { $in: dustbinIds } } },
      {
        $group: {
          _id: null,
          totalWeight: { $sum: "$weight" }
        }
      }
    ]);
    const totalWasteGram = wasteResult.length > 0 ? wasteResult[0].totalWeight : 0;

    res.status(200).json({
      success: true,
      data: {
        panchayat,
        totalUsers,
        totalDustbins,
        activeDustbins,
        totalWasteGram,
        users,
        dustbins
      }
    });
  } catch (err) {
    res.status(500).json({ success: false, message: "Server error", error: err.message });
  }
}

async function getAllDustbins(req, res) {
  try {
    const dustbins = await dustbinModel.find().populate('panchayat', 'name');
    res.status(200).json({
      success: true,
      dustbins
    });
  } catch (err) {
    res.status(500).json({ success: false, message: "Server error", error: err.message });
  }
}

async function updatePanchayatStatus(req, res) {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!['pending', 'approved', 'rejected'].includes(status)) {
      return res.status(400).json({ success: false, message: "Invalid status value" });
    }

    const panchayat = await panchayatModel.findByIdAndUpdate(
      id,
      { status },
      { new: true }
    );

    if (!panchayat) {
      return res.status(404).json({ success: false, message: "Panchayat not found" });
    }

    res.status(200).json({ success: true, message: `Panchayat status updated to ${status} successfully`, panchayat });
  } catch (err) {
    res.status(500).json({ success: false, message: "Server error", error: err.message });
  }
}

module.exports = {
  getOverallStats,
  getAllPanchayats,
  createPanchayat,
  getPanchayatDetails,
  getAllDustbins,
  updatePanchayatStatus
};
