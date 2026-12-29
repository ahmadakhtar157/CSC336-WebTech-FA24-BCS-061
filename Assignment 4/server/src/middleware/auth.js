import jwt from "jsonwebtoken";
import User from "../models/User.js";

// Custom authentication middleware protecting private API routes
export async function requireAuth(req, res, next) {
  const authHeader = req.headers.authorization || "";
  const bearerToken = authHeader.startsWith("Bearer ") ? authHeader.slice(7).trim() : null;
  const cookieToken = req.cookies?.token || null;
  const token = bearerToken || cookieToken;

  if (!token) {
    return res.status(401).json({
      success: false,
      message: "Authentication required. Please log in to continue.",
    });
  }

  try {
    const secret = process.env.JWT_SECRET;
    const payload = jwt.verify(token, secret);
    const user = await User.findById(payload.sub).select("name email createdAt");
    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Account associated with this token no longer exists.",
      });
    }
    req.user = user;
    next();
  } catch {
    return res.status(401).json({
      success: false,
      message: "Invalid or expired authentication token.",
    });
  }
}
