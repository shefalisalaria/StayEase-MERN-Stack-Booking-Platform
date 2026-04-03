const express = require('express');
const app = express();
const mongoose = require('mongoose');
const methodOverride = require('method-override');
const ejsMate = require('ejs-mate');
const path = require('node:path');
const session = require('express-session');
const flash = require('connect-flash');
const ExpressError = require('./utils/ExpressError');
const listingsRoutes = require('./routes/listing');
const reviewsRoutes = require('./routes/review');
const MONGODB_URL = 'mongodb://127.0.0.1:27017/Wanderlust';
const passport = require('passport');
const LocalStrategy = require('passport-local');
const User = require('./models/User');
const userRoutes = require('./routes/user');


const sessionOptions = {
    secret: 'wanderlustsecretkey',
    resave: false,
    saveUninitialized: true,
    cookie: {
        expires: Date.now() + 7 * 24 * 60 * 60 * 1000,
        maxAge: 7 * 24 * 60 * 60 * 1000,
        httpOnly: true,
    },
};

passport.use(new LocalStrategy(User.authenticate()));
passport.serializeUser(User.serializeUser());
passport.deserializeUser(User.deserializeUser());

app.engine('ejs', ejsMate);
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));
app.use(methodOverride('_method'));
app.use(session(sessionOptions));
app.use(passport.initialize());
app.use(passport.session());
app.use(flash());

app.use((req, res, next) => {
    res.locals.success = req.flash('success');
    res.locals.error = req.flash('error');
    next();
});

app.use('/listings' , listingsRoutes)
app.use('/listings/:id/reviews' , reviewsRoutes)
app.use('/signup', userRoutes)

app.all('*', (req, res, next) => {
    next(new ExpressError(404, 'Page Not Found'));
});

app.use((err, req, res, next) => {
    const { status = 500, message = 'Something went wrong' } = err;
    res.status(status).render('error.ejs', { message });
});

async function main() {
    await mongoose.connect(MONGODB_URL);
    console.log('Connected to MongoDB');
    const port = 8080;
    app.listen(port , () => {
        console.log(`App is listening on port ${port}`);
    });
}

main().catch((err) => {
    console.error('Error connecting to MongoDB', err);
});
