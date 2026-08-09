const userModel = require("../models/user.model.js");
const productModel = require("../models/product.model.js");
const notificationModel = require("../models/notification.model.js");
const getDataUri = require("../utils/dataUri.js");
const cloudinary = require("../utils/cloudinary.js");

async function getAllStudents(req, res) {
    try {
        const { role, panchayat } = req.user;
        let filter = { role: "user" };
        if (role === "admin") {
            if (panchayat) filter.panchayat = panchayat;
            else return res.status(403).json({ message: "Admin not assigned to a Panchayat" });
        }
        const students = await userModel.find(filter).select("-password");
        res.status(200).json({
            message: "Students retrieved successfully",
            students
        })
    } catch (err) {
        res.status(500).json({
            message: "Server error",
            error: err.message
        });

    }
}
async function updateStudentUID(req, res) {
    try {
        const { role, panchayat } = req.user;
        const { id } = req.params;
        const { uid } = req.body;
        
        let filter = { _id: id };
        if (role === "admin") {
            if (panchayat) filter.panchayat = panchayat;
            else return res.status(403).json({ message: "Admin not assigned to a Panchayat" });
        }
        
        const student = await userModel.findOneAndUpdate(filter, { uid: uid.toLowerCase() }, { returnDocument: "after" }).select("-password");
        if (!student) {
            return res.status(404).json({ message: "Student not found" });
        }
        res.status(200).json({
            message: "Student UID updated successfully",
            student
        });
    } catch (err) {
        res.status(500).json({
            message: "Server error",
            error: err.message
        });
    }
}

async function deleteStudent(req, res) {
    try {
        const { role, panchayat } = req.user;
        const { id } = req.params;
        
        let filter = { _id: id };
        if (role === "admin") {
            if (panchayat) filter.panchayat = panchayat;
            else return res.status(403).json({ message: "Admin not assigned to a Panchayat" });
        }
        
        const student = await userModel.findOneAndDelete(filter).select("-password");
        if (!student) {
            return res.status(404).json({ message: "Student not found" });
        }
        res.status(200).json({
            message: "Student deleted successfully",
            student
        });
    } catch (err) {
        res.status(500).json({
            message: "Server error",
            error: err.message
        });

    }
}
async function promoteToAdmin(req, res) {
    try {
        const { role, panchayat } = req.user;
        const { id } = req.params;
        
        let filter = { _id: id };
        if (role === "admin") {
            if (panchayat) filter.panchayat = panchayat;
            else return res.status(403).json({ message: "Admin not assigned to a Panchayat" });
        }
        
        const user = await userModel.findOneAndUpdate(filter, { role: "admin" }, { returnDocument: "after" }).select("-password");
        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }
        res.status(200).json({
            message: "User promoted to admin successfully",
            user
        });
    } catch (err) {
        res.status(500).json({
            message: "Server error",
            error: err.message
        });
    }
}
async function addProduct(req, res) {
    try {
        const { name, price } = req.body;
        const file = req.file;

        if (!name || !price || !file) {
            return res.status(400).json({ message: "Product name, price, and image are required" });
        }
        const parsedPrice = Number(price);
        if (isNaN(parsedPrice)) {
            return res.status(400).json({ message: "Invalid price format. Price must be a number." });
        }

        const fileUri = getDataUri(file);


        const myCloud = await cloudinary.uploader.upload(fileUri.content);

        const product = new productModel({
            name,
            price: parsedPrice,
            image: myCloud.secure_url
        });

        await product.save();

        res.status(201).json({
            message: "Product added successfully",
            product
        });

    } catch (err) {
        res.status(500).json({
            message: "Server error",
            error: err.message
        });
    }
}

async function deleteProduct(req, res) {
    try {
        const { id } = req.params;
        const product = await productModel.findByIdAndDelete(id);

        if (!product) {
            return res.status(404).json({ message: "Product not found" });
        }

        res.status(200).json({
            message: "Product deleted successfully",
            product
        });

    } catch (err) {
        res.status(500).json({
            message: "Server error",
            error: err.message
        });
    }
}

async function getStudentById(req, res) {
    try {
        const { role, panchayat } = req.user;
        const { id } = req.params;
        
        let filter = { _id: id };
        if (role === "admin") {
            if (panchayat) filter.panchayat = panchayat;
            else return res.status(403).json({ message: "Admin not assigned to a Panchayat" });
        }
        
        const student = await userModel.findOne(filter).select("-password");
        if (!student) {
            return res.status(404).json({ message: "Student not found" });
        }
        res.status(200).json({
            message: "Student found successfully",
            student
        });
    } catch (err) {
        res.status(500).json({
            message: "Server error",
            error: err.message
        });
    }
}

async function getNotificitations(req,res){
    try{
        const { role, panchayat } = req.user;
        let filter = {};
        if (role === "admin") {
            if (panchayat) filter.panchayat = panchayat;
            else return res.status(403).json({ message: "Admin not assigned to a Panchayat" });
        }
        // Assuming notifications have a panchayat field, or we just let them see all if no panchayat field exists on notifications.
        // For now, let's just fetch all notifications if they don't have a panchayat scoping, 
        // but if they do, we should filter. Let's add filter just in case.
        const notifications = await notificationModel.find(filter).sort({ createdAt: -1 });
        res.status(200).json({
            message: "Notifications retrieved successfully",
            notifications
        });
    } catch (err) {
        res.status(500).json({
            message: "Server error",
            error: err.message
        });

    }
}

async function updateStudentStatus(req, res) {
    try {
        const { role, panchayat } = req.user;
        const { id } = req.params;
        const { status } = req.body;

        if (!['pending', 'approved', 'rejected'].includes(status)) {
            return res.status(400).json({ message: "Invalid status value" });
        }

        let filter = { _id: id, role: "user" };
        if (role === "admin") {
            if (panchayat) filter.panchayat = panchayat;
            else return res.status(403).json({ message: "Admin not assigned to a Panchayat" });
        }

        const student = await userModel.findOneAndUpdate(
            filter,
            { status },
            { new: true }
        ).select("-password");

        if (!student) {
            return res.status(404).json({ message: "Student not found or not in your Panchayat" });
        }

        res.status(200).json({
            success: true,
            message: `Student status updated to ${status} successfully`,
            student
        });
    } catch (err) {
        res.status(500).json({
            message: "Server error",
            error: err.message
        });
    }
}

module.exports = {
    getAllStudents,
    updateStudentUID,
    deleteStudent,
    promoteToAdmin,
    addProduct,
    deleteProduct,
    getStudentById,
    getNotificitations,
    updateStudentStatus
}