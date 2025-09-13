const jwt = require('jsonwebtoken');
const userRepository = require('../repositories/userRepository');
const { hashPassword, comparePassword } = require('../utils/password');

// User registration controller
const register = async (req, res) => {
  try {
    const { username, password } = req.body;
    const hashedPassword = await hashPassword(password);
    userRepository.createUser(username, hashedPassword);
    res.status(201).send('User registered successfully');
  } catch (error) {
    res.status(500).send('Error registering user');
  }
};

// User login controller
const login = async (req, res) => {
  const { username, password } = req.body;
  const user = userRepository.findUserByUsername(username);

  // Mitigate timing attacks by using a constant-time comparison
  const hash = user ? user.password : await hashPassword('dummy_password_for_timing_attack_mitigation');
  const passwordMatch = await comparePassword(password, hash);

  if (user && passwordMatch) {
    // Generate a JWT token
    const accessToken = jwt.sign({ username: user.username }, process.env.JWT_SECRET);
    res.json({ accessToken });
  } else {
    // We intentionally send a generic error message to prevent username enumeration
    res.status(401).send('Invalid credentials');
  }
};

module.exports = {
  register,
  login,
};