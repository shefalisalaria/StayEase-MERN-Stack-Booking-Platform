const express = require('express')
const router = express.Router();
const passport = require('passport');
const User = require('../models/User');
const wrapAsync = require('../utils/wrapAsync');

router.get('/signup', (req, res) => {
    res.render('Users/signup.ejs');
});

router.post('/signup', wrapAsync(async (req, res) => {
    try{const { username, email, password } = req.body;
    const newUser = new User({ email, username });
    await User.register(newUser, password);
    req.flash('success', 'Welcome to Wanderlust!');
    res.redirect('/listings');
}
 catch(e){
    req.flash('error', e.message);
    res.redirect('/signup');
}
}));

router.get('/login', (req, res) => {
    res.render('Users/login.ejs');
});

router.post(
    '/login',
    passport.authenticate('local', {
        failureRedirect: '/login',
        failureFlash: true,
    }),
    async (req, res) => {
        req.flash('success', 'Welcome back to Wanderlust!');
        res.redirect('/listings');
    }
);

module.exports = router;