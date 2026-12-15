'use strict';

const express = require('express');
const bodyParser = require('body-parser');
const expect = require('chai');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

const apiRoutes = require(path.join(process.cwd(), 'routes', 'api.js'));
const fccTestingRoutes = require(path.join(process.cwd(), 'routes', 'fcctesting.js'));
const runner = require(path.join(process.cwd(), 'test-runner.js'));

const app = express();

app.use('/public', express.static(path.join(process.cwd(), 'public')));

app.use(cors({ origin: '*' })); // For FCC testing purposes only

app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// Index page (static HTML)
app.route('/').get(function (req, res) {
  res.sendFile(path.join(process.cwd(), 'views', 'index.html'));
});

// For FCC testing purposes
fccTestingRoutes(app);

// Routing for API
apiRoutes(app);

// 404 Not Found Middleware
app.use(function (req, res) {
  res.status(404)
    .type('text')
    .send('Not Found');
});

const port = process.env.PORT || 3000;

if (!process.env.VERCEL) {
  app.listen(port, function () {
    console.log('Listening on port ' + port);
    if (process.env.NODE_ENV === 'test') {
      console.log('Running Tests...');
      setTimeout(function () {
        try {
          runner.run();
        } catch (e) {
          console.log('Tests are not valid:');
          console.error(e);
        }
      }, 1500);
    }
  });
}

module.exports = app; // for testing
