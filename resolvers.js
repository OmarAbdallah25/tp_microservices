const grpc = require('@grpc/grpc-js');
const protoLoader = require('@grpc/proto-loader');

const movieProtoDefinition = protoLoader.loadSync('movie.proto', {
  keepCase: true, longs: String, enums: String, defaults: true, oneofs: true,
});
const tvShowProtoDefinition = protoLoader.loadSync('tvShow.proto', {
  keepCase: true, longs: String, enums: String, defaults: true, oneofs: true,
});
const movieProto = grpc.loadPackageDefinition(movieProtoDefinition).movie;
const tvShowProto = grpc.loadPackageDefinition(tvShowProtoDefinition).tvShow;

const getMovieClient = () => new movieProto.MovieService('localhost:50051', grpc.credentials.createInsecure());
const getTVClient = () => new tvShowProto.TVShowService('localhost:50052', grpc.credentials.createInsecure());

const resolvers = {
  Query: {
    movie: (_, { id }) => new Promise((resolve, reject) => {
      getMovieClient().getMovie({ movie_id: id }, (err, res) => err ? reject(err) : resolve(res.movie));
    }),
    movies: () => new Promise((resolve, reject) => {
      getMovieClient().searchMovies({}, (err, res) => err ? reject(err) : resolve(res.movies));
    }),
    tvShow: (_, { id }) => new Promise((resolve, reject) => {
      getTVClient().getTvshow({ tv_show_id: id }, (err, res) => err ? reject(err) : resolve(res.tv_show));
    }),
    tvShows: () => new Promise((resolve, reject) => {
      getTVClient().searchTvshows({}, (err, res) => err ? reject(err) : resolve(res.tv_shows));
    }),
  },

  Mutation: {
    createMovie: (_, { title, description }) => new Promise((resolve, reject) => {
      getMovieClient().createMovie({ title, description }, (err, res) => err ? reject(err) : resolve(res.movie));
    }),
    updateMovie: (_, { id, title, description }) => new Promise((resolve, reject) => {
      getMovieClient().updateMovie({ id, title, description }, (err, res) => err ? reject(err) : resolve(res.movie));
    }),
    deleteMovie: (_, { id }) => new Promise((resolve, reject) => {
      getMovieClient().deleteMovie({ movie_id: id }, (err, res) => err ? reject(err) : resolve(res.success));
    }),

    createTVShow: (_, { title, description }) => new Promise((resolve, reject) => {
      getTVClient().createTvshow({ title, description }, (err, res) => err ? reject(err) : resolve(res.tv_show));
    }),
    updateTVShow: (_, { id, title, description }) => new Promise((resolve, reject) => {
      getTVClient().updateTvshow({ id, title, description }, (err, res) => err ? reject(err) : resolve(res.tv_show));
    }),
    deleteTVShow: (_, { id }) => new Promise((resolve, reject) => {
      getTVClient().deleteTvshow({ tv_show_id: id }, (err, res) => err ? reject(err) : resolve(res.success));
    }),
  },
};

module.exports = resolvers;