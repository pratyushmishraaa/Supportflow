// TODO: Implement

export const addMessage = async (orgId, user, ticketId, body) => {
  // 1. Verify ticket belongs to org and user has access
  // 2. Customers can only send public messages
  // 3. Agents/admins can send public or internal messages
  // 4. Persist message
  // 5. Update ticket updatedAt
  // 6. Emit Socket.IO message:new event
  // 7. Enqueue notification
  throw new Error('Not implemented');
};

export const getMessages = async (orgId, user, ticketId) => {
  // 1. Verify ticket access
  // 2. Customers: return only public messages (messageType = 'public')
  // 3. Agents/admins: return all messages
  throw new Error('Not implemented');
};
