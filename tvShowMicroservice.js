const grpc = require('@grpc/grpc-js');
const protoLoader = require('@grpc/proto-loader');

const tvShowProtoPath = 'tvShow.proto';
const tvShowProtoDefinition = protoLoader.loadSync(tvShowProtoPath, {
  keepCase: true,
  longs: String,
  enums: String,
  defaults: true,
  oneofs: true,
});
const tvShowProto = grpc.loadPackageDefinition(tvShowProtoDefinition).tvShow;

// Base de données en mémoire
let tvShows = [
  { id: '1', title: 'Breaking Bad', description: 'Un professeur de chimie devient fabricant de drogue.' },
  { id: '2', title: 'Stranger Things', description: 'Des enfants affrontent des forces surnaturelles.' },
];
let nextId = 3;

const tvShowService = {
  getTvshow: (call, callback) => {
    const tv_show = tvShows.find(s => s.id === call.request.tv_show_id);
    if (tv_show) {
      callback(null, { tv_show });
    } else {
      callback({ code: grpc.status.NOT_FOUND, message: 'Série non trouvée' });
    }
  },

  searchTvshows: (call, callback) => {
    const { query } = call.request;
    const result = query
      ? tvShows.filter(s => s.title.toLowerCase().includes(query.toLowerCase()))
      : tvShows;
    callback(null, { tv_shows: result });
  },

  createTvshow: (call, callback) => {
    const { title, description } = call.request;
    const tv_show = { id: String(nextId++), title, description };
    tvShows.push(tv_show);
    callback(null, { tv_show });
  },

  updateTvshow: (call, callback) => {
    const { id, title, description } = call.request;
    const index = tvShows.findIndex(s => s.id === id);
    if (index !== -1) {
      tvShows[index] = { id, title, description };
      callback(null, { tv_show: tvShows[index] });
    } else {
      callback({ code: grpc.status.NOT_FOUND, message: 'Série non trouvée' });
    }
  },

  deleteTvshow: (call, callback) => {
    const index = tvShows.findIndex(s => s.id === call.request.tv_show_id);
    if (index !== -1) {
      tvShows.splice(index, 1);
      callback(null, { success: true });
    } else {
      callback({ code: grpc.status.NOT_FOUND, message: 'Série non trouvée' });
    }
  },
};

const server = new grpc.Server();
server.addService(tvShowProto.TVShowService.service, tvShowService);
const port = 50052;
server.bindAsync(`0.0.0.0:${port}`, grpc.ServerCredentials.createInsecure(), (err, port) => {
  if (err) { console.error('Erreur:', err); return; }
  console.log(`Microservice Séries TV sur le port ${port}`);
});