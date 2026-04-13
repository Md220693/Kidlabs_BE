const httpStatus = require('http-status');
const { User } = require('../models');
const ApiError = require('../utils/ApiError');
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
const bcrypt = require("bcryptjs");

/**
 * Create a user
 * @param {Object} userBody
 * @returns {Promise<User>}
 */
// const createUser = async (userBody) => {
//   if (await User.isEmailTaken(userBody.email)) {
//     throw new ApiError(httpStatus.BAD_REQUEST, 'Email already taken');
//   }
//   return User.create(userBody);
// };


const createUser = async (userBody) => {
  if(!userBody.role)
    userBody['role'] = 3
  // check if email already exists
  const existing = await prisma.user.findFirst({
    where: { email: userBody.email }
  });

  if (existing) {
    throw new ApiError(httpStatus.BAD_REQUEST, "Email already taken");
  }

  // hash password
  const hashedPassword = await bcrypt.hash(userBody.password, 10);

  // create user
  const user = await prisma.user.create({
    data: {
      name: userBody.name,
      email: userBody.email,
      password: hashedPassword,
      phone: userBody.phone || null
    }
  });

  // create user role (IMPORTANT: use connect)
  await prisma.userRole.create({
    data: {
      userId: user.userId,
      roleId: userBody.role
    }
  });
  user['role'] = userBody.role
  return user;
};
/**
 * Query for users
 * @param {Object} filter - Mongo filter
 * @param {Object} options - Query options
 * @param {string} [options.sortBy] - Sort option in the format: sortField:(desc|asc)
 * @param {number} [options.limit] - Maximum number of results per page (default = 10)
 * @param {number} [options.page] - Current page (default = 1)
 * @returns {Promise<QueryResult>}
 */
/*const queryUsers = async (filter, options) => {
  const users = await User.paginate(filter, options);
  return users;
};
*/
/**
 * Get user by id
 * @param {ObjectId} id
 * @returns {Promise<User>}
 */
const getUserById = async (id) => {
  return prisma.user.findUnique({
    where: { userId: Number(id) },
  });
};

/**
 * Get user by email
 * @param {string} email
 * @returns {Promise<User>}
 */
const getUserByEmail = async (email) => {
  return prisma.user.findUnique({
    where: { email },
  });
};

/**
 * Update user by id
 * @param {ObjectId} userId
 * @param {Object} updateBody
 * @returns {Promise<User>}
 */
const updateUserById = async (userId, updateBody) => {
  const user = await prisma.user.findUnique({
    where: { userId: Number(userId) },
  });

  if (!user) {
    throw new ApiError(httpStatus.NOT_FOUND, "User not found");
  }

  if (updateBody.password) {
    updateBody.password = await bcrypt.hash(updateBody.password, 10);
  }

  return prisma.user.update({
    where: { userId: Number(userId) },
    data: updateBody,
  });
};

/**
 * Delete user by id
 * @param {ObjectId} userId
 * @returns {Promise<User>}
 */
const deleteUserById = async (userId) => {
  return prisma.user.delete({
    where: { userId: Number(userId) },
  });
};

module.exports = {
  createUser,
  getUserById,
  getUserByEmail,
  updateUserById,
  deleteUserById,
};
