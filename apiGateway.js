const express = require('express');
const { ApolloServer } = require('@apollo/server');
const { expressMiddleware } = require('@as-integrations/express4');
const cors = require('cors');
const grpc = require('@grpc/grpc-js');
const protoLoader = require('@grpc/proto-loader');
const resolvers = require('./resolvers');
const typeDefs = require('fs').readFileSync('./schema.gql', 'utf8');

const app = express();

const movieProtoDefinition = protoLoader.loadSync('movie.proto', {
  keepCase: true, longs: String, enums: String, defaults: true, oneofs: true,
});
const tvShowProtoDefinition = protoLoader.loadSync('tvShow.proto', {
  keepCase: true, longs: String, enums: String, defaults: true, oneofs: true,
});
const movieProto = grpc.loadPackageDefinition(movieProtoDefinition).movie;
const tvShowProto = grpc.loadPackageDefinition(tvShowProtoDefinition).tvShow;

const movieClient = () => new movieProto.MovieService('localhost:50051', grpc.credentials.createInsecure());
const tvClient = () => new tvShowProto.TVShowService('localhost:50052', grpc.credentials.createInsecure());

// ─── REST : Films ────────────────────────────────────────────
app.get('/movies', (req, res) => {
  movieClient().searchMovies({}, (err, response) => {
    err ? res.status(500).json({ error: err.message }) : res.json(response.movies);
  });
});

app.get('/movies/:id', (req, res) => {
  movieClient().getMovie({ movie_id: req.params.id }, (err, response) => {
    err ? res.status(500).json({ error: err.message }) : res.json(response.movie);
  });
});

app.post('/movies', express.json(), (req, res) => {
  const { title, description } = req.body;
  movieClient().createMovie({ title, description }, (err, response) => {
    err ? res.status(500).json({ error: err.message }) : res.status(201).json(response.movie);
  });
});

app.put('/movies/:id', express.json(), (req, res) => {
  const { title, description } = req.body;
  movieClient().updateMovie({ id: req.params.id, title, description }, (err, response) => {
    err ? res.status(500).json({ error: err.message }) : res.json(response.movie);
  });
});

app.delete('/movies/:id', (req, res) => {
  movieClient().deleteMovie({ movie_id: req.params.id }, (err, response) => {
    err ? res.status(500).json({ error: err.message }) : res.json({ success: response.success });
  });
});

// ─── REST : Séries TV ────────────────────────────────────────
app.get('/tvshows', (req, res) => {
  tvClient().searchTvshows({}, (err, response) => {
    err ? res.status(500).json({ error: err.message }) : res.json(response.tv_shows);
  });
});

app.get('/tvshows/:id', (req, res) => {
  tvClient().getTvshow({ tv_show_id: req.params.id }, (err, response) => {
    err ? res.status(500).json({ error: err.message }) : res.json(response.tv_show);
  });
});

app.post('/tvshows', express.json(), (req, res) => {
  const { title, description } = req.body;
  tvClient().createTvshow({ title, description }, (err, response) => {
    err ? res.status(500).json({ error: err.message }) : res.status(201).json(response.tv_show);
  });
});

app.put('/tvshows/:id', express.json(), (req, res) => {
  const { title, description } = req.body;
  tvClient().updateTvshow({ id: req.params.id, title, description }, (err, response) => {
    err ? res.status(500).json({ error: err.message }) : res.json(response.tv_show);
  });
});

app.delete('/tvshows/:id', (req, res) => {
  tvClient().deleteTvshow({ tv_show_id: req.params.id }, (err, response) => {
    err ? res.status(500).json({ error: err.message }) : res.json({ success: response.success });
  });
});

// ─── GraphQL ─────────────────────────────────────────────────
async function startServer() {
  const apolloServer = new ApolloServer({ typeDefs, resolvers });
  await apolloServer.start();

  app.use('/graphql',
    cors(),
    express.json(),
    expressMiddleware(apolloServer),
  );

  app.listen(3000, () => {
    console.log('API Gateway sur http://localhost:3000');
    console.log('GraphQL sur http://localhost:3000/graphql');
  });
}

startServer();