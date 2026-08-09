import {createServer} from 'node:http';

const port = Number(process.env.E2E_FAILURE_SERVER_PORT || 3100);

const server = createServer((_request, response) => {
  response.writeHead(503, {'content-type': 'application/json'});
  response.end(JSON.stringify({errors: [{message: 'E2E CMS intentionally unavailable.'}]}));
});

server.listen(port, '0.0.0.0', () => {
  console.log(`E2E failure server listening on ${port}.`);
});
