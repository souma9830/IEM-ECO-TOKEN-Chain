const mongoose = require('mongoose');
const wasteLogModel = require('../models/waste.model.js');

async function getCollegeWasteLast7Days(req, res) {
  try {
    const { role, panchayat } = req.user;
    const last7Days = new Date();
    last7Days.setDate(last7Days.getDate() - 7);

    let pipeline = [];
    
    if (role === "admin") {
      if (!panchayat) return res.status(403).json({ message: "Admin not assigned to a Panchayat" });
      pipeline.push({
         $lookup: {
             from: "dustbins",
             localField: "dustbinId",
             foreignField: "_id",
             as: "dustbinInfo"
         }
      });
      pipeline.push({ $unwind: "$dustbinInfo" });
      pipeline.push({
         $match: { "dustbinInfo.panchayat": new mongoose.Types.ObjectId(panchayat) }
      });
    }

    pipeline.push({ $match: { createdAt: { $gte: last7Days } } });
    pipeline.push({
      $group: {
        _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } },
        totalWaste: { $sum: "$weight" }
      }
    });
    pipeline.push({ $sort: { _id: 1 } });

    const data = await wasteLogModel.aggregate(pipeline);

    res.status(200).json({
      message: "College waste data for the last 7 days retrieved successfully",
      data
    });
  } catch (err) {
    res.status(500).json({
      message: "Server error",
      error: err.message
    });
  }
}

async function getUserWasteLast7Days(req, res) {
  try {
    const userId = new mongoose.Types.ObjectId(req.user.id);
    const last7Days = new Date();
    last7Days.setDate(last7Days.getDate() - 7);

    const data = await wasteLogModel.aggregate([
      {
        $match: {
          userId: userId,
          createdAt: { $gte: last7Days }
        }
      },
      {
        $group: {
          _id: {
            $dateToString: { format: "%Y-%m-%d", date: "$createdAt" }
          },
          totalWaste: { $sum: "$weight" }
        }
      },
      {
        $sort: { _id: 1 }
      }
    ]);

    res.status(200).json({
      message: "User waste data for the last 7 days retrieved successfully",
      data
    });
  } catch (err) {
    res.status(500).json({
      message: "Server error",
      error: err.message
    });
  }
}

async function getUserWasteById(req, res) {
  try {
    const { role, panchayat } = req.user;
    const { id } = req.params;
    const objectUserId = new mongoose.Types.ObjectId(id);
    
    if (role === "admin") {
        if (!panchayat) return res.status(403).json({ message: "Admin not assigned to a Panchayat" });
        const userModel = require('../models/user.model.js');
        const user = await userModel.findOne({ _id: objectUserId, panchayat });
        if (!user) return res.status(403).json({ message: "User not in your Panchayat" });
    }
    console.log(objectUserId);
    const last7Days = new Date();
    last7Days.setDate(last7Days.getDate() - 7);

    const data = await wasteLogModel.aggregate([
      {
        $match: {
          userId: objectUserId,
          createdAt: { $gte: last7Days }
        }
      },
      {
        $group: {
          _id: {
            $dateToString: { format: "%Y-%m-%d", date: "$createdAt" }
          },
          totalWaste: { $sum: "$weight" }
        }
      },
      {
        $sort: { _id: 1 }
      }
    ]);

    res.status(200).json({
      message: "User waste data for the last 7 days retrieved successfully",
      data
    });
  } catch (err) {
    res.status(500).json({
      message: "Server error",
      error: err.message
    });
  }
}

async function getTotalWasteWeight(req, res) {
  try {
    const { role, panchayat } = req.user;

    let pipeline = [];
    
    if (role === "admin") {
      if (!panchayat) return res.status(403).json({ message: "Admin not assigned to a Panchayat" });
      pipeline.push({
         $lookup: {
             from: "dustbins",
             localField: "dustbinId",
             foreignField: "_id",
             as: "dustbinInfo"
         }
      });
      pipeline.push({ $unwind: "$dustbinInfo" });
      pipeline.push({
         $match: { "dustbinInfo.panchayat": new mongoose.Types.ObjectId(panchayat) }
      });
    }

    pipeline.push({
      $group: {
        _id: null,
        totalWeight: { $sum: "$weight" }
      }
    });

    const result = await wasteLogModel.aggregate(pipeline);

    const totalWeight = result.length > 0 ? result[0].totalWeight : 0;
    const totalKG = (totalWeight / 1000).toFixed(2);

    res.status(200).json({
      success: true,
      totalWasteGram: totalWeight,
      totalWasteKG: totalKG,
      message: "Total waste weight retrieved successfully"
    });

  } catch (err) {
    res.status(500).json({
      success: false,
      message: "Server error",
      error: err.message
    });
  }
}

module.exports = {
  getCollegeWasteLast7Days,
  getUserWasteLast7Days,
  getUserWasteById,
  getTotalWasteWeight
};