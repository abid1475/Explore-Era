const express = require('express');
const path = require('path');
const bcrypt = require('bcrypt');
const multer = require('multer');
const session = require('express-session');

const User = require('./models/user');
const Booking = require('./models/bookingSchema');
const Destination = require('./models/destination');
const Rating = require('./models/rating');

const app = express();

// Set view engine and middleware
app.set('view engine', 'ejs');
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));

// Configure express-session
app.use(session({
  secret: 'your-secret-key', // Replace with a strong, random secret
  resave: false,
  saveUninitialized: false,
  cookie: { 
    secure: false, // Set to true in production with HTTPS
    maxAge: 24 * 60 * 60 * 1000 // Session expires after 24 hours
  }
}));

// Middleware to check if user is authenticated
const isAuthenticated = (req, res, next) => {
  if (req.session.userId) {
    return next();
  }
  res.redirect('/login');
};

// Routes
app.get('/', async(req, res) => {
  const newDet = await Destination.find({});
  let rating = await Rating.find({});
  res.render('index', { newDet, rating });

});

app.get('/register', (req, res) => {
  res.render('register');
});

app.post('/register', async (req, res) => {
  const { fullname, username, email, password } = req.body;
  const saltRounds = 10;

  try {
    const existingUser = await User.findOne({ $or: [{ email }, { username }] });
    if (existingUser) {
      return res.send('Email or Username already exists.');
    }

    const hashedPassword = await bcrypt.hash(password, saltRounds);
    const newUser = new User({ fullname, username, email, password: hashedPassword });
    await newUser.save();
    res.render('login');
  } catch (err) {
    console.error(err);
    res.send('Error occurred during registration.');
  }
});

app.get('/login', (req, res) => {
  res.render('login');
});

app.post('/login', async (req, res) => {
  const { email, password } = req.body;

  try {
    const user = await User.findOne({ email });
    if (!user) {
      return res.send('Invalid email.');
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.send('Invalid password.');
    }

    // Store user ID in session
    req.session.userId = user._id;
    res.redirect('/home');
  } catch (err) {
    console.error(err);
    res.send('Error occurred during login.');
  }
});

app.get('/logout', (req, res) => {
  req.session.destroy(null, (err) => {
    if (err) {
      console.error(err);
      res.redirect('/login');
    }
  });
  res.redirect('/login');
});

app.get('/home', isAuthenticated, async (req, res) => {
  try {
    const newDet = await Destination.find({});
    const booked = await Booking.find({});
    let rating = await Rating.find({});
    const users = await User.findOne({ _id: req.session.userId });
    if (!users) {
      return res.render('home', { users: null, newDet });
    }
    res.render('home', { users, newDet, booked, rating });
  } catch (err) {
    console.error(err);
    res.redirect('/login');
  }
});

app.get('/booking', isAuthenticated, (req, res) => {
  res.render('booking');
});

app.post('/book', isAuthenticated, async (req, res) => {
  try {
    const { name, email, contact, from, to, adults, friends, travelClass, departureDate } = req.body;
    
    await Booking.create({
      name,
      email,
      contact,
      from,
      to,
      adults: parseInt(adults),
      friends: parseInt(friends),
      travelClass,
      departureDate,
    });

    res.redirect('/home')
  } catch (error) {
    res.status(400).json({
      success: false,
      message: 'Error creating booking',
      error: error.message
    });
  }
});

app.get('/dashboard', isAuthenticated, async (req, res) => {
  try {
    let rating = await Rating.find({});
    const newDet = await Destination.find({});
    res.render('dashboard', { newDet, rating});
  } catch (err) {
    console.error(err);
    res.redirect('/login');
  }
});

app.get('/creatingnew', isAuthenticated, (req, res) => {
  res.render('creatingDistenation');
});

// Multer setup
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'public/images/uploads');
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + '-' + file.originalname);
  }
});

const upload = multer({ storage: storage });

app.post('/creatingnew', isAuthenticated, upload.single('image'), async (req, res) => {
  try {


    const { title, description, persons, price } = req.body;
    

    
    const newDestination = new Destination({
      title,
      description,
      image: req.file.filename,
      persons,
      price
    });
    await newDestination.save();
    res.redirect('/home');
  } catch (err) {
    console.error(err);
    res.status(500).send('Error creating destination');
  }
});



app.get('/rating', isAuthenticated, (req, res) => {
  res.render('rating');
});

app.post('/create-rating', isAuthenticated, async (req, res) => {
  try {
    const rating = await Rating.create({
      name: req.body.name,
      email: req.body.email,
      comment: req.body.comment
    });
    console.log(rating);
    res.redirect('/ratingview');
  } catch (err) {
    console.error(err);
    res.status(500).send('Error creating rating');
  }
});

app.get('/ratingview', isAuthenticated, async (req, res) => {
  try {
    const ratings = await Rating.find({});
    res.render('ratingview', { ratings });
  } catch (err) {
    console.error(err);
    res.status(500).send('Error fetching ratings');
  }
});

app.get('/delete-des/:id', isAuthenticated, async (req, res) => {
  try {
    const { id } = req.params;
    await Destination.findByIdAndDelete(id);
    res.redirect('/dashboard');
  } catch (err) {
    console.error(err);
    res.status(500).send('Error deleting destination');
  }
});

app.get('/bookingpanel', isAuthenticated, async(req, res)=>{
  const booked = await Booking.find({});
  res.render('bookingpanel', { booked })
})



app.listen(3000, () => {
  console.log('Server started on port 3000');
});