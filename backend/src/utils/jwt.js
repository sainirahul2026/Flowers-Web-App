import jwt from 'jsonwebtoken';

export const signToken = (user) => {
  const secret = process.env.JWT_SECRET || 'bloom_and_bliss_dev_fallback_secret_change_in_prod';
  return jwt.sign(
    { id: user._id, role: user.role },
    secret,
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );
};
