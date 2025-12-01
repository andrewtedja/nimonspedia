import * as userRepository from '../repositories/userRepository.js';

export const getUserProfile = async (userId) => {
    const user = await userRepository.findById(userId);

    if (!user) {
        throw new Error('User not found');
    }

    if (user.isAdmin()) {
        console.log('is admin');
    }

    return user;
    // raw user object
};

export const getAllUser = async () => {
    const users = await userRepository.findAll();

    return users;
}