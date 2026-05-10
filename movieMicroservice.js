const grpc = require('@grpc/grpc-js');
const protoLoader = require('@grpc/proto-loader');

const movieProtoPath = 'movie.proto';
const movieProtoDefinition = protoLoader.loadSync(movieProtoPath, {
  keepCase: true,
  longs: String,
  enums: String,
  defaults: true,
  oneofs: true,
});
const movieProto = grpc.loadPackageDefinition(movieProtoDefinition).movie;

// Base de données en mémoire (remplacer par MongoDB/MySQL à l'étape 14)
let movies = [
  { id: '1', title: 'Inception', description: 'Un film de Christopher Nolan sur les rêves.' },
  { id: '2', title: 'Interstellar', description: 'Un voyage à travers le cosmos.' },
];
let nextId = 3;

const movieService = {
  getMovie: (call, callback) => {
    const movie = movies.find(m => m.id === call.request.movie_id);
    if (movie) {
      callback(null, { movie });
    } else {
      callback({ code: grpc.status.NOT_FOUND, message: 'Film non trouvé' });
    }
  },

  searchMovies: (call, callback) => {
    const { query } = call.request;
    const result = query
      ? movies.filter(m => m.title.toLowerCase().includes(query.toLowerCase()))
      : movies;
    callback(null, { movies: result });
  },

  createMovie: (call, callback) => {
    const { title, description } = call.request;
    const movie = { id: String(nextId++), title, description };
    movies.push(movie);
    callback(null, { movie });
  },

  updateMovie: (call, callback) => {
    const { id, title, description } = call.request;
    const index = movies.findIndex(m => m.id === id);
    if (index !== -1) {
      movies[index] = { id, title, description };
      callback(null, { movie: movies[index] });
    } else {
      callback({ code: grpc.status.NOT_FOUND, message: 'Film non trouvé' });
    }
  },

  deleteMovie: (call, callback) => {
    const index = movies.findIndex(m => m.id === call.request.movie_id);
    if (index !== -1) {
      movies.splice(index, 1);
      callback(null, { success: true });
    } else {
      callback({ code: grpc.status.NOT_FOUND, message: 'Film non trouvé' });
    }
  },
};

const server = new grpc.Server();
server.addService(movieProto.MovieService.service, movieService);
const port = 50051;
server.bindAsync(`0.0.0.0:${port}`, grpc.ServerCredentials.createInsecure(), (err, port) => {
  if (err) { console.error('Erreur:', err); return; }
  console.log(`Microservice Films sur le port ${port}`);
});