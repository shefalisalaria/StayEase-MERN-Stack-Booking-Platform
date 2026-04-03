const mongoose = require('mongoose');
const Schema = mongoose.Schema;
const Review = require('./Reviews');


const listingSchema = new Schema ({

    title: {
         type: String,
         required: true
    },

    description : String ,

    image: {
    filename: { type: String, default: "listingimage" },
    url: {
      type: String,
      default:
        "https://images.unsplash.com/photo-1625505826533-5c80aca7d157?fm=jpg&q=60&w=3000&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8MTF8fG9jZWFuJTIwYmVhY2h8ZW58MHx8MHx8fDA%3D",
      set: (v) =>
        v === ""
          ? "https://images.unsplash.com/photo-1625505826533-5c80aca7d157?fm=jpg&q=60&w=3000&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8MTF8fG9jZWFuJTIwYmVhY2h8ZW58MHx8MHx8fDA%3D"
          : v,
    },
  },
  price: Number,
  location: String,
  country: String,

  reviews :[
    {
      type : Schema.Types.ObjectId,
      ref : 'Review'
    }
  ]
});

listingSchema.post('findOneAndDelete', async (listing) => {
  if (listing) {
    await Review.deleteMany({ _id: { $in: listing.reviews } });
  }
});
 
module.exports = mongoose.model('listing' , listingSchema);