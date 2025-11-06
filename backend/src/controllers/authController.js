const jwt = require('jsonwebtoken');
const User = require('../models/User');
const logger = require('../utils/logger');



exports.login = async (req, res) => {
    const { username, password } = req.body;
    if (!username || !password) {
        return res.status(400).json({ message: 'Username and password required' });
    }
    // ... дальше проверка логина
};
// Генерация access token
function generateAccessToken(user) {
    return jwt.sign(
        {
            userId: user.id,
            username: user.username,
            role: user.role
        },
        process.env.JWT_SECRET,
        { expiresIn: process.env.JWT_EXPIRE || '7d' }
    );
}

// Генерация refresh token
function generateRefreshToken(user) {
    return jwt.sign(
        {
            userId: user.id
        },
        process.env.JWT_SECRET,
        { expiresIn: process.env.JWT_REFRESH_EXPIRE || '30d' }
    );
}

class AuthController {
    async login(req, res, next) {
        try {
            const { username, password } = req.body;

            if (!username || !password) {
                return res.status(400).json({
                    success: false,
                    message: 'Username and password are required'
                });
            }

            const user = await User.findOne({ where: { username } });

            if (!user || !user.isActive) {
                return res.status(401).json({
                    success: false,
                    message: 'Invalid credentials'
                });
            }

            const isPasswordValid = await user.comparePassword(password);

            if (!isPasswordValid) {
                return res.status(401).json({
                    success: false,
                    message: 'Invalid credentials'
                });
            }

            const accessToken = generateAccessToken(user);
            const refreshToken = generateRefreshToken(user);

            user.refreshToken = refreshToken;
            user.lastLogin = new Date();
            await user.save();

            logger.info(`User logged in: ${username}`);

            res.json({
                success: true,
                data: {
                    user: user.toJSON(),
                    accessToken,
                    refreshToken
                }
            });
        } catch (error) {
            logger.error('Login error:', error);
            next(error);
        }
    }

    async logout(req, res, next) {
        try {
            const user = req.user;
            user.refreshToken = null;
            await user.save();

            logger.info(`User logged out: ${user.username}`);

            res.json({
                success: true,
                message: 'Logged out successfully'
            });
        } catch (error) {
            logger.error('Logout error:', error);
            next(error);
        }
    }

    async refreshToken(req, res, next) {
        try {
            const { refreshToken } = req.body;

            if (!refreshToken) {
                return res.status(400).json({
                    success: false,
                    message: 'Refresh token is required'
                });
            }

            const decoded = jwt.verify(refreshToken, process.env.JWT_SECRET);
            const user = await User.findByPk(decoded.userId);

            if (!user || user.refreshToken !== refreshToken) {
                return res.status(401).json({
                    success: false,
                    message: 'Invalid refresh token'
                });
            }

            const accessToken = generateAccessToken(user);

            res.json({
                success: true,
                data: { accessToken }
            });
        } catch (error) {
            logger.error('Refresh token error:', error);
            res.status(401).json({
                success: false,
                message: 'Invalid or expired refresh token'
            });
        }
    }

    async getCurrentUser(req, res, next) {
        try {
            res.json({
                success: true,
                data: req.user.toJSON()
            });
        } catch (error) {
            logger.error('Get current user error:', error);
            next(error);
        }
    }
}

module.exports = new AuthController();