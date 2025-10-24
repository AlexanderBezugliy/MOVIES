import { clerkClient } from "@clerk/express";
import Booking from "../model/Booking.js";
import Movie from "../model/Movies.js";




// API Controller Function to Get User Bookings
export const getUserBookings = async (request, response) => {
    try {
        const user = request.auth().userId
        
        const bookings = await Booking.find({user}).populate({
            path: "show",
            populate: {path: "movie"}
        }).sort({createdAt: -1 })

        response.json({ success: true, bookings })

    } catch (error) {
        console.error(error.message);
        response.json({ success: false, message: error.message });
    }
}

// API Controller Function to Add Favorite Movie in Clerk User Metadata
export const addFavorite = async (request, response) => {
    try {
        const { movieId } = request.body;
        const userId = request.auth().userId;

        const user = await clerkClient.users.getUser(userId)

        if (!user.privateMetadata.favorites) {
            user.privateMetadata.favorites = []
        }

        if (!user.privateMetadata.favorites.includes(movieId)) {
            user.privateMetadata.favorites.push(movieId)
        }

        await clerkClient.users.updateUserMetadata(userId, {privateMetadata: user.privateMetadata})

        response.json({ success: true, message: "Favorite added successfully." })

    } catch (error) {
        console.error(error.message);
        response.json({ success: false, message: error.message });
    }
}

// API Controller Function to UPDATE Favorite Movie in Clerk User Metadata
export const updateFavorite = async (request, response) => {
    try {
        const { movieId } = request.body;
        const userId = request.auth().userId;

        const user = await clerkClient.users.getUser(userId)

        if (!user.privateMetadata.favorites) {
            user.privateMetadata.favorites = []
        }

        if (!user.privateMetadata.favorites.includes(movieId)) {
            user.privateMetadata.favorites.push(movieId)
        } else {
            user.privateMetadata.favorites = user.privateMetadata.favorites.filter((item) => item !== movieId)
        }

        await clerkClient.users.updateUserMetadata(userId, {privateMetadata: user.privateMetadata})

        response.json({ success: true, message: "Favorite movies updated." })

    } catch (error) {
        console.error(error.message);
        response.json({ success: false, message: error.message });
    }
}

export const getFavorites = async (request, response) => {
    try {
        const user = await clerkClient.users.getUser(request.auth().userId);

        const favorites = user.privateMetadata.favorites;

        // Getting movies from database
        const movies = await Movie.find({ _id: {$in: favorites} })

        response.json({ success: true, movies })
    } catch (error) {
        console.error(error.message);
        response.json({ success: false, message: error.message });
    }
}