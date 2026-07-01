// index.js
const app = require('./app');
require('./config/db'); 
const PORT = 5000;
app.listen(PORT, () => {
    console.log(` Server is starting up...`);
    console.log(`Server running at port ${PORT}`);
});