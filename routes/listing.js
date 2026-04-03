const express = require('express')
const router = express.Router();
const Listing = require('../models/listing');
const { listingSchema } = require('../schema');
const wrapAsync = require('../utils/wrapAsync');
const ExpressError = require('../utils/ExpressError');


function validateSchema(req, res, next) {
    const { error } = listingSchema.validate(req.body);
    if (error) {
        const errMsg = error.details.map((el) => el.message).join(',');
        throw new ExpressError(400, errMsg);
    }
    next();
}

// INDEX
router.get('/', wrapAsync(async (req, res) => {
    const allListings = await Listing.find({});
    res.render('Listings/index.ejs', { allListings });
}));

// NEW
router.get('/new', (req, res) => {
    res.render('Listings/new.ejs');
});

// CREATE
router.post('/', validateSchema, wrapAsync(async (req, res) => {
    const newListing = new Listing(req.body.listing);
    await newListing.save();
    req.flash('success', 'New listing created successfully!');
    res.redirect('/listings');
}));

// SHOW
router.get('/:id', wrapAsync(async (req, res) => {
    const { id } = req.params;
    const foundListing = await Listing.findById(id).populate('reviews');
    if (!foundListing) {
        req.flash('error', 'Listing you requested for does not exist.');
        return res.redirect('/listings');
    }
    res.render('Listings/show.ejs', { listing: foundListing });
}));

// EDIT
router.get('/:id/edit', wrapAsync(async (req, res) => {
    const { id } = req.params;
    const editListing = await Listing.findById(id);
    if (!editListing) {
        req.flash('error', 'Listing you requested for does not exist.');
        return res.redirect('/listings');
    }
    res.render('Listings/edit.ejs', { listing: editListing });
}));

// UPDATE
router.put('/:id', validateSchema, wrapAsync(async (req, res) => {
    const { id } = req.params;
    const updatedListing = await Listing.findByIdAndUpdate(id, { ...req.body.listing });
    if (!updatedListing) {
        req.flash('error', 'Listing you requested for does not exist.');
        return res.redirect('/listings');
    }
    req.flash('success', 'Listing updated successfully!');
    res.redirect(`/listings/${id}`);
}));

// DELETE 
router.delete('/:id', wrapAsync(async (req, res) => {
    const { id } = req.params;
    const deletedListing = await Listing.findByIdAndDelete(id);
    if (!deletedListing) {
        req.flash('error', 'Listing you requested for does not exist.');
        return res.redirect('/listings');
    }
    req.flash('success', 'Listing deleted successfully!');
    res.redirect('/listings');
}));

module.exports = router;