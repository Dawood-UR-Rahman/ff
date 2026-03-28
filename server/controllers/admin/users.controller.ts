import type { Request, Response } from "express";
import { User, Log } from "../../models/index";
import { generateToken } from "../../middleware/auth";
import type { AuthRequest } from "../../middleware/auth";

export async function getAllUsers(req: Request, res: Response) {
  try {
    const users = await User.find().select("-password").sort({ createdAt: -1 });
    res.json(users);
  } catch (error) {
    console.error("Get users error:", error);
    res.json([]);
  }
}

export async function updateUser(req: Request, res: Response) {
  try {
    const { username, email, role, isVerified } = req.body;
    const user = await User.findByIdAndUpdate(
      req.params.id,
      { username, email, role, isVerified },
      { new: true }
    ).select("-password");

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    await Log.create({ action: "User updated", details: `User ${user.username} updated`, level: "info" });
    res.json(user);
  } catch (error) {
    console.error("Update user error:", error);
    res.status(500).json({ message: "Failed to update user" });
  }
}

export async function deleteUser(req: AuthRequest, res: Response) {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }
    await User.findByIdAndDelete(req.params.id);
    await Log.create({ action: "User deleted", details: `User ${user.username} deleted`, level: "warning" });
    res.json({ message: "User deleted" });
  } catch (error) {
    console.error("Delete user error:", error);
    res.status(500).json({ message: "Failed to delete user" });
  }
}

export async function toggleUser(req: Request, res: Response) {
  try {
    const { isActive } = req.body;
    await User.findByIdAndUpdate(req.params.id, { isVerified: isActive });
    res.json({ message: "User updated" });
  } catch (error) {
    console.error("Toggle user error:", error);
    res.status(500).json({ message: "Failed to update user" });
  }
}

export async function loginAsUser(req: Request, res: Response) {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }
    const token = generateToken(user._id.toString());
    res.json({
      token,
      user: {
        _id: user._id,
        username: user.username,
        email: user.email,
        role: user.role,
        isVerified: user.isVerified,
      },
    });
  } catch (error) {
    console.error("Login as user error:", error);
    res.status(500).json({ message: "Failed to login as user" });
  }
}
