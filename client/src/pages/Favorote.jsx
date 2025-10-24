import React from 'react'
import MovieCard from '../components/MovieCard'
import BlureCircle from '../components/BlureCircle'
import { useAppContext } from '../context/appContext'

const Favorite = () => {
    const { favoriteMovies } = useAppContext();

    return  favoriteMovies.length > 0 ? (
        <div className='relative my-40 mb-60 px-6 md:px-16 lg:px-40 xl:px-44 overflow-hidden min-h-[80vh]'>
            {/* circles */}
            <BlureCircle top='150px' left='0px' />
            <BlureCircle bottom='50px' right='50px' />

            {/* title */}
            <h1 className='text-lg font-medium my-4'>Your Favorite Movies</h1>

            {/* movies - cards */}
            <div className='flex flex-wrap max-sm:justify-center gap-8'>
                {favoriteMovies.map((movie) => (
                    <MovieCard 
                        key={movie._id} 
                        movie={movie} 
                    />
                ))}
            </div>
        </div>
    ) : (
        <div className='flex flex-col items-center justify-center h-screen'>
            <h1 className='text-3xl font-bold text-center'>No movies available</h1>
        </div>
    )
}

export default Favorite
