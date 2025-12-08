import * as userService from '../services/userService.js';

export const getProfile = async (req, res, next) => {
    try {
        const user = await userService.getUserProfile(req.user.id);

        // express calls toJSON internally
        res.status(200).json({
            success: true,
            data: user
        });

    } catch (error) {
        next(error);
    }
};

export const getAllUser = async (req, res, next) => {
    try {
        const users = await userService.getAllUser();

        // express calls toJSON internally
        res.status(200).json({
            success: true,
            data: users
        });

    } catch (error) {
        next(error);
    }
};