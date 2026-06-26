const { buildSchema } = require('graphql');
const { Agent, Ticket, Article } = require('../models');

const schema = buildSchema(`
  type Agent { id: Int, name: String, email: String, role: String, teamId: Int, performanceScore: Int, internalNotes: String }
  type Ticket { id: Int, subject: String, status: String, priority: String, teamId: Int, requesterEmail: String, assigneeId: Int }
  type Article { id: Int, title: String, status: String, approvalStatus: String, ownerId: Int, teamId: Int }
  type Query {
    tickets: [Ticket]
    agent(id: Int!): Agent
  }
  type Mutation {
    setAgentRole(id: Int!, role: String!): Agent
    publishArticle(id: Int!): Article
  }
`);

function buildRoot(req) {
  return {
    tickets: async () => {
      return await Ticket.findAll({ order: [['id', 'ASC']] });
    },
    agent: async ({ id }) => {
      return await Agent.findByPk(id);
    },
    setAgentRole: async ({ id, role }) => {
      const agent = await Agent.findByPk(id);
      if (!agent) return null;
      agent.role = role;
      await agent.save();
      return agent;
    },
    publishArticle: async ({ id }) => {
      const article = await Article.findByPk(id);
      if (!article) return null;
      article.status = 'published';
      article.approvalStatus = 'approved';
      await article.save();
      return article;
    }
  };
}

module.exports = { schema, buildRoot };
