const express = require("express");
const router = express.Router();
const verifycookie = require("../middleware/verify");
const {
  createUser,
  updateUser,
  deleteUser,
  getUsers,
  searchUsers,
} = require("../controllers/adminController");

router.post("/users", verifycookie("admin"), createUser);

router.put("/users/:userId", verifycookie("admin"), updateUser);

router.delete("/users/:userId", verifycookie("admin"), deleteUser);

router.get("/users", verifycookie("admin"), getUsers);

router.get("/users/search", verifycookie("admin"), searchUsers);

module.exports = router;
