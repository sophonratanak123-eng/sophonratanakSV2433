const express = require('express');
const app = express();
const PORT = 4000;

// GET Libary Bootstrap from node_modules
app.use("/bootstrap", express.static(__dirname + "/node_modules/bootstrap/dist"));

// GET File & Open Bootstrap.html
app.get
("/", (req, res) => {
    res.sendFile(__dirname + "/public/bootstrap.html");
});

// Startup Server NodeJS
app.listen(PORT, () => {
    console.log(`Server is running with:  
        http://localhost:${PORT}`);

});