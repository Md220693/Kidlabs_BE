const express = require('express');
const auth = require('../../middlewares/auth');
const validate = require('../../middlewares/validate');
const userValidation = require('../../validations/user.validation');
const userController = require('../../controllers/user.controller');

const router = express.Router();

// Create user → only SUPER_ADMIN (manage_users)
router
  .route('/')
  .post(
    auth('manage_users'),
    validate(userValidation.createUser),
    userController.createUser
  )

  // Get users → read access
  .get(
    auth('manage_users'),
    validate(userValidation.getUsers),
    userController.getUsers
  );

// Single user routes
router
  .route('/:userId')
  .get(
    auth('manage_users'),
    validate(userValidation.getUser),
    userController.getUser
  )
  .patch(
    auth('manage_users'),
    validate(userValidation.updateUser),
    userController.updateUser
  )
  .delete(
    auth('manage_users'),
    validate(userValidation.deleteUser),
    userController.deleteUser
  );

// Optional: current user
router.get(
  '/me',
  auth(), // only logged-in user
  (req, res) => {
    res.send(req.user);
  }
);

module.exports = router;