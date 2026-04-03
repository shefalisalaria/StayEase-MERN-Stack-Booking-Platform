const express = require('express')
const router = express.Router({ mergeParams: true });
const {reviewSchema} = require('../schema.js');
const Listing = require('../models/listing');
const Review = require('../models/Reviews');
const wrapAsync = require('../utils/wrapAsync');
const ExpressError = require('../utils/ExpressError');

function validateReview(req, res, next) {
    const { error } = reviewSchema.validate(req.body);
    if (error) {
        const errMsg = error.details.map((el) => el.message).join(',');
        throw new ExpressError(400, errMsg);
    }
    next();
}
router.get('/', (req, res) => {
    res.redirect('/listings');
});


router.post('/', validateReview, wrapAsync(async (req, res) => {
    const { id } = req.params;
    const listing = await Listing.findById(id);
    if (!listing) {
        req.flash('error', 'Listing you requested for does not exist.');
        return res.redirect('/listings');
    }

    const newReview = new Review(req.body.review);
    await newReview.save();

    listing.reviews.push(newReview._id);
    await listing.save();

    req.flash('success', 'Review added successfully!');
    res.redirect(`/listings/${id}`);
}));

// DELETE REVIEW
router.delete('/:reviewId', wrapAsync(async (req, res) => {
    const { id, reviewId } = req.params;

    const listing = await Listing.findByIdAndUpdate(id, {
        $pull: { reviews: reviewId },
    });
    if (!listing) {
        req.flash('error', 'Listing you requested for does not exist.');
        return res.redirect('/listings');
    }

    await Review.findByIdAndDelete(reviewId);
    req.flash('success', 'Review deleted successfully!');
    res.redirect(`/listings/${id}`);
}));

module.exports= router;