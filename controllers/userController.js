const { readUsers, writeUsers } = require("../utils/fileHandler");
const { v4: uuidv4 } = require("uuid");

const getUsers = (req, res) => {
  let users = readUsers();
  const { search, sort, order } = req.query;

  if (search) {
    users = users.filter(user =>
      user.name.toLowerCase().includes(search.toLowerCase())
    );
  }

  if (sort) {
    users.sort((a, b) => {
      if (order === "desc") {
        return (b[sort] || "").localeCompare(a[sort] || "");
      }
      return (a[sort] || "").localeCompare(b[sort] || "");
    });
  }

  res.json(users);
};

const getUserById = (req, res) => {
  const users = readUsers();
  const user = users.find(u => u.id === req.params.id);

  if (!user) {
    return res.status(404).json({ message: "User not found" });
  }

  res.json(user);
};

const createUser = (req, res) => {
  const users = readUsers();
  const { name, email } = req.body;

  if (!name || !email) {
    return res.status(400).json({ message: "Name and Email required" });
  }

  // 🔥 Unique email check
  const emailExists = users.some(
    user => user.email.toLowerCase() === email.toLowerCase()
  );

  if (emailExists) {
    return res.status(400).json({ message: "Email already exists" });
  }

  const newUser = {
    id: uuidv4(),
    name,
    email
  };

  users.push(newUser);
  writeUsers(users);

  res.status(201).json(newUser);
};

const updateUser = (req, res) => {
  const users = readUsers();
  const index = users.findIndex(u => u.id === req.params.id);

  if (index === -1) {
    return res.status(404).json({ message: "User not found" });
  }

  const { name, email } = req.body;

  if (email) {
    const emailExists = users.some(
      user =>
        user.email.toLowerCase() === email.toLowerCase() &&
        user.id !== req.params.id
    );

    if (emailExists) {
      return res.status(400).json({ message: "Email already exists" });
    }
  }

  users[index] = {
    ...users[index],
    name: name || users[index].name,
    email: email || users[index].email
  };

  writeUsers(users);

  res.json(users[index]);
};

const deleteUser = (req, res) => {
  let users = readUsers();
  const filteredUsers = users.filter(u => u.id !== req.params.id);

  if (users.length === filteredUsers.length) {
    return res.status(404).json({ message: "User not found" });
  }

  writeUsers(filteredUsers);

  res.json({ message: "User deleted successfully" });
};

module.exports = {
  getUsers,
  getUserById,
  createUser,
  updateUser,
  deleteUser
};