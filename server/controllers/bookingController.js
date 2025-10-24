import { request, response } from "express";
import Booking from "../model/Booking.js";
import Show from "../model/Show.js";


// Function to check availability of selected seats for a movie
const checkSeatsAvailability = async (showId, selectedSeats) => {
    try {
        const showData = await Show.findById(showId);

        if (!showData) return false;

        const occupiedSeats = showData.occupiedSeats;

        const isAnySeatTaken = selectedSeats.some((seat) => occupiedSeats[seat]);

        return !isAnySeatTaken;
    } catch (error) {
        console.log(error.message)
        return false;
    }
}

export const createBooking = async (request, response) => {
    try {
        const {userId} = request.auth();
        const {showId, selectedSeats} = request.body;
        const { origin } = request.headers;

        // Check if the seat is available for the selected show
        const isAvailable = await checkSeatsAvailability(showId, selectedSeats)

        if (!isAvailable) {
            return response.json({ success: false, message: "Selected Seats are not available." })
        }

        // Get the show details
        const showData = await Show.findById(showId).populate('movie');

        // Create a new booking
        const booking = await Booking.create({
            user: userId,
            show: showId,
            amount: showData.showPrice * selectedSeats.length,
            bookedSeats: selectedSeats

        })

        selectedSeats.map((seat) => {
            showData.occupiedSeats[seat] = userId;
        })

        showData.markModified('occupiedSeats');

        await showData.save();

        // Stripe Gateway Initialize
        response.json({ success: true, message: 'Booked successfully'})
    } catch (error) {
        console.log(error.message);
        response.json({ success: false, message: error.message })
    }
}


export const getOccupiedSeats = async (request, response) => {
    try {
        const { showId } = request.params;

        const showData = await Show.findById(showId);

        const occupiedSeats = Object.keys(showData.occupiedSeats);

        response.json({ success: true, occupiedSeats })

    } catch (error) {
        console.log(error.message);
        response.json({ success: false, message: error.message })
    }
}