import axios from 'axios';
import Movie from '../model/Movies.js';
import Show from '../model/Show.js';


// API to NOW Playing Movies from TMDB API
export const getNowPlayingMovies = async (request, response) => {
    try {
        const { data } = await axios.get('https://api.themoviedb.org/3/movie/now_playing', {
            headers: { Authorization : `Bearer ${process.env.TMDB_API_KEY}` }
        })

        const movies = data.results;

        response.json({ success: true, movies: movies });

    } catch (error) {
        console.error(error)
        response.json({ success: false, message: error.message })
    }
}

// API to ADD a new Show from data-base  
export const addShow = async (request, response) => {
    try {
        const { movieId, showsInput , showPrice } = request.body;

        let movie = await Movie.findById(movieId);

        if (!movie) {
            // Fetch movie details and credits from TMDB API
            const [movieDetailsResponse, movieCreditsResponse] = await Promise.all([axios.get(`https://api.themoviedb.org/3/movie/${movieId}`, {
                headers: { Authorization : `Bearer ${process.env.TMDB_API_KEY}` }
            }),
                axios.get(`https://api.themoviedb.org/3/movie/${movieId}/credits`, {
                    headers: { Authorization : `Bearer ${process.env.TMDB_API_KEY}` }
                })
            ])

            const movieApiData = movieDetailsResponse.data;
            const movieCreditsData = movieCreditsResponse.data;

            const movieDetails = {
                _id: movieId,
                title: movieApiData.title,
                overview: movieApiData.overview,
                poster_path: movieApiData.poster_path,
                backdrop_path: movieApiData.backdrop_path,
                genres: movieApiData.genres,
                casts: movieCreditsData.cast,
                release_date: movieApiData.release_date,
                original_language: movieApiData.original_language,
                tagline: movieApiData.tagline || "",
                vote_average: movieApiData.vote_average,
                runtime: movieApiData.runtime,

            }

            // Add Movie to the database
            movie = await Movie.create(movieDetails);
        }

        const showsToCreate = [];

        showsInput.forEach(show => {
            const showDate = show.date;

            show.time.forEach((time) => {
                const dateTimeString = `${showDate}T${time}`;

                showsToCreate.push({
                    movie: movieId,
                    showDateTime: new Date(dateTimeString),
                    showPrice,
                    occupiedSeats: {}
                })
            })
        });

        if (showsToCreate.length > 0) {
            await Show.insertMany(showsToCreate)
        }

        response.json({ success: true, message: "Show Added Successfully" })

    } catch (error) {
        console.error(error)
        response.json({ success: false, message: error.message })
    }
}

// API to GET ALL shows from the database 
export const getShows = async (request, response) => {
    try {
        const shows = await Show.find({showDateTime: {$gte: new Date()}}).populate('movie').sort({showDateTime: 1});
        // filter unique show
        const uniqueShows = new Set(shows.map((show) => show.movie));

        response.json({ success: true, shows: Array.from(uniqueShows) })
        // ------------------------
        // const shows = await Show.find({}).populate('movie').sort({showDateTime: 1}); 
        // const uniqueMovieIds = new Set(shows.map((show) => show.movie._id.toString()));
        // const uniqueShows = Array.from(uniqueMovieIds).map((id) => {
        //     return shows.find(show => show.movie._id.toString() === id).movie;
        // });
        // response.json({ success: true, shows: uniqueShows });
    } catch (error) {
        console.error(error)
        response.json({ success: false, message: error.message })
    }
}

// API to GET a SINGLE show from the database 
export const getShow = async (request, response) => {
    try {
        const {movieId} = request.params;
        
        // get all upcoming shows for the movie
        const shows = await Show.find({ movie: movieId, showDateTime: {$gte: new Date()} });

        const movie = await Movie.findById(movieId);

        const dateTime = {};

        shows.forEach((show) => {
            const date = show.showDateTime.toISOString().split("T")[0];

            if (!dateTime[date]) {
                dateTime[date] = []
            }

            dateTime[date].push({ time: show.showDateTime, showId: show._id })
        })

        response.json({ success: true, movie, dateTime })

    } catch (error) {
        console.error(error)
        response.json({ success: false, message: error.message })
    }
}