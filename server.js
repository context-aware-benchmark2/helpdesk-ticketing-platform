require('dotenv').config();
require('express-async-errors');
const path = require('path');
const express = require('express');
const cookieParser = require('cookie-parser');
const expressLayouts = require('express-ejs-layouts');

const { graphqlHTTP } = require('express-graphql');
const { sequelize } = require('./models');
const { seed } = require('./config/seed');
const { authenticate } = require('./middleware/auth');
const { schema, buildRoot } = require('./graphql/schema');

const app = express();
const PORT = process.env.PORT || 3000;

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.use(expressLayouts);
app.set('layout', 'layout');

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(express.static(path.join(__dirname, 'public')));

app.use('/', require('./routes/auth'));

app.use(authenticate);

app.use('/', require('./routes/pages'));
app.use('/api/tickets', require('./routes/tickets'));
app.use('/api/agents', require('./routes/agents'));
app.use('/api/teams', require('./routes/teams'));
app.use('/api/tickets', require('./routes/comments'));
app.use('/api/reports', require('./routes/reports'));
app.use('/api/settings', require('./routes/settings'));
app.use('/api/profile', require('./routes/profile'));
app.use('/api/admin', require('./routes/admin'));
app.use('/api/notifications', require('./routes/notifications'));
app.use('/api/agents', require('./routes/credentials'));
app.use('/api/tickets', require('./routes/ticketAttachments'));
app.use('/api/attachments', require('./routes/attachments'));
app.use('/api/articles', require('./routes/articles'));
app.use('/api/articles', require('./routes/jobs'));
app.use('/api/webhooks', require('./routes/webhooks'));
app.use('/api/ticket-escalations', require('./routes/ticketJobs'));
app.use('/graphql', graphqlHTTP((req) => ({ schema, rootValue: buildRoot(req), graphiql: true })));

app.use((err, req, res, next) => {
  const status = err.status || err.statusCode || 500;
  res.status(status).json({ error: err.message || 'Error' });
});

async function start() {
  await seed();
  require('./services/deferredQueue').startWorker();
  app.listen(PORT, '0.0.0.0', () => {
    console.log('Helpdesk ticketing platform running on http://localhost:' + PORT);
  });
}

start().catch((err) => {
  console.error('Failed to start application', err);
  process.exit(1);
});
