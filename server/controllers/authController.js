import User from '../models/User.js';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import crypto from 'crypto';

const generateAccessToken = (userId) => {
  return jwt.sign({ userId }, process.env.JWT_SECRET || 'secret', {
    expiresIn: '15m',
  });
};

const generateRefreshToken = () => {
  return crypto.randomBytes(40).toString('hex');
};

const sendTokens = async (res, user, rememberMe) => {
  const accessToken = generateAccessToken(user._id);
  const refreshToken = generateRefreshToken();

  // Hash the refresh token before saving to DB
  const salt = await bcrypt.genSalt(10);
  const hashedRefreshToken = await bcrypt.hash(refreshToken, salt);

  user.refreshTokens.push(hashedRefreshToken);
  await user.save();

  // Set refresh token in HTTP-only cookie
  res.cookie('jwt_refresh', refreshToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV !== 'development',
    sameSite: 'strict',
    maxAge: rememberMe ? 7 * 24 * 60 * 60 * 1000 : 24 * 60 * 60 * 1000, // 7 days or 1 day
  });

  return accessToken;
};

export const registerUser = async (req, res) => {
  const { name, email, password, role, rememberMe } = req.body;

  const userExists = await User.findOne({ email });
  if (userExists) {
    return res.status(400).json({ message: 'User already exists' });
  }

  const user = await User.create({
    name,
    email,
    password,
    role: role || 'Member',
  });

  if (user) {
    const accessToken = await sendTokens(res, user, rememberMe);

    res.status(201).json({
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      accessToken,
    });
  } else {
    res.status(400).json({ message: 'Invalid user data' });
  }
};

export const authUser = async (req, res) => {
  const { email, password, rememberMe } = req.body;

  const user = await User.findOne({ email });

  if (user && (await user.matchPassword(password))) {
    const accessToken = await sendTokens(res, user, rememberMe);

    res.json({
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      accessToken,
    });
  } else {
    res.status(401).json({ message: 'Invalid email or password' });
  }
};

export const refreshTokenHandler = async (req, res) => {
  const refreshToken = req.cookies.jwt_refresh;

  if (!refreshToken) {
    return res.status(401).json({ message: 'Not authorized, no refresh token' });
  }

  // Find user that might have this token
  const users = await User.find({});
  let foundUser = null;
  let matchingTokenHash = null;

  for (const user of users) {
    for (const hash of user.refreshTokens) {
      const isMatch = await bcrypt.compare(refreshToken, hash);
      if (isMatch) {
        foundUser = user;
        matchingTokenHash = hash;
        break;
      }
    }
    if (foundUser) break;
  }

  if (!foundUser) {
    return res.status(403).json({ message: 'Invalid refresh token' });
  }

  const newAccessToken = generateAccessToken(foundUser._id);
  res.json({ accessToken: newAccessToken });
};

export const logoutUser = async (req, res) => {
  const refreshToken = req.cookies.jwt_refresh;
  
  if (refreshToken && req.user) {
    // Remove the current refresh token from DB (optional: clear all, but here just clear the one or all if simple)
    const user = await User.findById(req.user._id);
    if(user) {
       user.refreshTokens = []; // Clear all sessions for simplicity, or iterate and remove just the matching one
       await user.save();
    }
  }

  res.cookie('jwt_refresh', '', {
    httpOnly: true,
    expires: new Date(0),
  });

  res.status(200).json({ message: 'Logged out successfully' });
};

export const getUsers = async (req, res) => {
  const users = await User.find({}).select('-password -refreshTokens');
  res.json(users);
};
