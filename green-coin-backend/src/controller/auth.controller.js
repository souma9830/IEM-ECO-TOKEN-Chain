const userModel = require('../models/user.model');
const panchayatModel = require('../models/panchayat.model');
const jwt = require('jsonwebtoken');
async function register(req, res) {
  try {
    const { name, email, password, rollNo, role, panchayat } = req.body;

    if (!email || !password || !name || !rollNo) {
      return res.status(400).json({ message: "Name, email, password, and roll number are required" });
    }

    const query = [{ email }];

    if (rollNo) {
      query.push({ rollNo });
    }

    const existingUser = await userModel.findOne({
      $or: query
    });

    if (existingUser) {
      return res.status(400).json({
        message: 'User with this email or roll number already exists'
      });
    }

    if ((!role || role === "user") && !panchayat) {
      return res.status(400).json({ message: "Panchayat is required for registration" });
    }

    const newUser = await userModel.create({
      name,
      email,
      password,
      role: role === "admin" ? "admin" : "user",
      rollNo,
      panchayat: panchayat ? panchayat : undefined,
      status: role === "admin" ? "approved" : "pending"
    });

    const userObj = newUser.toObject();
    delete userObj.password;

    const token = jwt.sign({
      id: newUser._id,
      role: newUser.role,
      panchayat: newUser.panchayat
    }, process.env.JWT_SECRET, { expiresIn: '7d' });

    res.cookie("token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production', // Only true in production
      sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
    });

    res.status(201).json({
      message: 'User registered successfully',
      user: userObj
    });

  } catch (err) {
    res.status(500).json({
      message: "Server error",
      error: err.message
    });
  }
}

async function login(req, res) {
  const { identifier, password } = req.body;
  try {
    if (!identifier || !password) {
      return res.status(400).json({ message: "Email/Roll number and password are required" });
    }

    const user = await userModel.findOne({
      $or: [
        { email: identifier },
        { rollNo: identifier }]
    }).select('+password');

    if (!user) {
      return res.status(400).json({
        message: 'Invalid credentials'
      });
    }

    const isMatch = await user.comparePassword(password);

    if (!isMatch) {
      return res.status(400).json({
        message: 'Invalid credentials'
      });
    }

    if (user.role === "admin" && user.panchayat) {
      const panchayat = await panchayatModel.findById(user.panchayat);
      if (panchayat && panchayat.status !== "approved") {
        return res.status(403).json({
          message: `Access Denied: Your Panchayat "${panchayat.name}" is ${panchayat.status || 'pending'} approval by the Central Government.`
        });
      }
    }

    if (user.role === "user" && (user.status === "pending" || user.status === "rejected")) {
      return res.status(403).json({
        message: `Access Denied: Your registration is ${user.status} approval by the Panchayat.`
      });
    }

    const token = jwt.sign({
      id: user._id,
      role: user.role,
      panchayat: user.panchayat
    }, process.env.JWT_SECRET, { expiresIn: '7d' });

    // res.cookie("token", token, {
    //     httpOnly: true,
    //     secure: true,
    //     sameSite: "none",
    // });
    res.cookie("token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production', // Only true in production
      sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
    });

    res.status(200).json({
      message: 'Login successful',
      user
    });
  } catch (err) {
    console.error("Login Error details:", err);
    res.status(500).json({
      message: "Server error",
      error: err.message
    });
  }
}

async function getMe(req, res) {
  try {
    const userId = req.user.id;
    const user = await userModel.findById(userId);

    res.status(200).json({
      message: 'User details fetched successfully',
      user
    })
  } catch (err) {
    res.status(500).json({
      message: "Server error",
      error: err.message
    });
  }
}

async function getPanchayatsPublic(req, res) {
  try {
    const panchayats = await panchayatModel.find({ status: 'approved' }, 'name region');
    res.status(200).json({ success: true, panchayats });
  } catch (err) {
    res.status(500).json({ success: false, message: "Server error", error: err.message });
  }
}

async function registerPanchayatPublic(req, res) {
  try {
    const { name, region, contactEmail, location } = req.body;
    if (!name) {
      return res.status(400).json({ success: false, message: "Panchayat name is required" });
    }
    const existing = await panchayatModel.findOne({ name });
    if (existing) {
      return res.status(400).json({ success: false, message: "Panchayat name already exists" });
    }
    const panchayat = new panchayatModel({
      name,
      region,
      contactEmail,
      location,
      status: 'pending'
    });
    await panchayat.save();
    res.status(201).json({
      success: true,
      message: "Panchayat registration request submitted successfully. Waiting for Central Government approval.",
      panchayat
    });
  } catch (err) {
    res.status(500).json({ success: false, message: "Server error", error: err.message });
  }
}

module.exports = {
  register,
  login,
  getMe,
  getPanchayatsPublic,
  registerPanchayatPublic
}