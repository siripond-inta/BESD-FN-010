const bodyParser = require('body-parser');
const express = require('express');
const cors = require('cors');
const user = require('./user');
const app = express();
const port = 3000;

app.use(cors());
app.use(express.json());

app.use(bodyParser.json())
app.use(bodyParser.urlencoded({extended: true}))
app.use('/users', user)
app.use('/public',express.static('public'))


app.get('/', (req, res) => {
  res.send('Hello World!')
})

app.listen(port, () => {
  console.log(`Example app listening on port ${port}`)
})

module.exports = app;
