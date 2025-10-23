// Mock in-memory database for testing without MongoDB
let users: any[] = [];
let groups: any[] = [];
let nextUserId = 1;
let nextGroupId = 1;

export const mockDb = {
  // User operations
  users: {
    create: (userData: any) => {
      const user = {
        _id: `user_${nextUserId++}`,
        ...userData,
        createdAt: new Date(),
        updatedAt: new Date(),
      };
      users.push(user);
      return user;
    },
    findOne: (query: any) => {
      if (query.email) {
        return users.find(u => u.email === query.email);
      }
      if (query.uniqueId) {
        return users.find(u => u.uniqueId === query.uniqueId);
      }
      return null;
    },
    findById: (id: string) => {
      return users.find(u => u._id === id);
    },
  },

  // Group operations
  groups: {
    create: (groupData: any) => {
      const group = {
        _id: `group_${nextGroupId++}`,
        ...groupData,
        expenses: [], // Initialize expenses array
        createdAt: new Date(),
        updatedAt: new Date(),
      };
      groups.push(group);
      return group;
    },
    find: (query: any) => {
      if (query.$or) {
        return groups.filter(g => {
          const creatorMatch = g.createdBy === query.$or[0]?.createdBy;
          const memberMatch = g.members?.some((m: any) => 
            m.userId === query.$or[1]?.['members.userId']
          );
          return creatorMatch || memberMatch;
        });
      }
      return groups;
    },
    findById: (id: string) => {
      return groups.find(g => g._id === id);
    },
    updateOne: (query: any, update: any) => {
      const group = groups.find(g => g._id === query._id);
      if (group && update.$push) {
        if (update.$push.members) {
          group.members.push(update.$push.members);
        }
        if (update.$push.expenses) {
          group.expenses.push(update.$push.expenses);
        }
      }
      return group;
    },
  },

  // Reset for testing
  reset: () => {
    users = [];
    groups = [];
    nextUserId = 1;
    nextGroupId = 1;
  },
};

// Create some demo data
export const initMockData = () => {
  // Demo user
  const demoUser = mockDb.users.create({
    email: 'demo@example.com',
    password: '$2a$10$XQKYzpPZFz2rN4RGhPqYyO7HlR.6xCc4XZLQ1aGdvZzPzYhQy1Ybe', // password: demo123
    name: 'Demo User',
    uniqueId: 'DEMO01',
    qrisImage: null,
  });

  // Demo group
  mockDb.groups.create({
    name: 'Sample Trip',
    createdBy: demoUser._id,
    createdByName: demoUser.name,
    members: [
      {
        userId: demoUser._id,
        uniqueId: demoUser.uniqueId,
        name: demoUser.name,
        joinedAt: new Date(),
      }
    ],
    expenses: [],
  });
};
