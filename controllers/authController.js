const User = require("../models/User");
const bcrypt = require("bcryptjs");
const Notification = require("../models/Notification");
const { sendEmail } = require("../utils/mailer");


// LOGIN PAGE
exports.getLogin = (req, res) => {
  res.render("login", { 
    page: "login",
    currentUser: req.session.user,
    message: ""
  });
};

// REGISTER PAGE
exports.getRegister = (req, res) => {
  res.render("register", { 
    page: "register",
    currentUser: req.session.user,
    message: ""
  });
};

// REGISTER POST
exports.postRegister = async (req, res) => {
  const { email, password } = req.body;

  const existing = await User.findOne({ email });
  if (existing) {
    return res.render("register", {
      page: "register",
      currentUser: null,
      message: "Email is already registered"
    });
  }

  const hashedPassword = await bcrypt.hash(password, 10);

  await User.create({
    email,
    password: hashedPassword
  });

  res.redirect("/login");
};

// LOGIN POST
exports.postLogin = async (req, res) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email });
  if (!user) {
    return res.render("login", {
      page: "login",
      currentUser: null,
      message: "Invalid email or password"
    });
  }

  const match = await bcrypt.compare(password, user.password);
  if (!match) {
    return res.render("login", {
      page: "login",
      currentUser: null,
      message: "Incorrect password"
    });
  }

  req.session.user = {
    id: user._id,
    email: user.email
  };
  try {
  await sendEmail({
    to: user.email,
    subject: "Welcome to Deadline Buddy 🎉",
    html: `
      <h2>Welcome to Deadline Buddy </h2>
      <p>You have successfully logged in.</p>
      <p>Start managing your tasks and never miss a deadline!</p>
    `
  });
} catch (err) {
  console.error("Email error:", err.message);
}

//  Save notification in DB
await Notification.create({
  userId: user._id,
  title: "Welcome to Deadline Buddy",
  message: "You have successfully logged in.",
  type: "login",
  read: false
});


  res.redirect("/dashboard");
};

// LOGOUT
exports.logout = (req, res) => {
  req.session.destroy(() => {
    res.redirect("/login");
  });
};
