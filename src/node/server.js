import httpServer from './src/app.js';
const PORT = process.env.PORT || 3000;

httpServer.listen(PORT, (error) => {
  if (error) {
    console.error('Error occurred, server can\'t start', error);
  } else {
    console.log(`Server is successfully running and listening on port ${PORT}`);
  }
});