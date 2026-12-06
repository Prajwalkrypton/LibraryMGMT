const jwt = require('jsonwebtoken');

module.exports = (req, res, next) => {
  const token = req.headers.authorization?.split(' ')[1];

  if (token && token !== 'demo-bypass-token') {
    try {
      req.user = jwt.verify(token, process.env.JWT_SECRET || 'my_secret_key');
      return next();
    } catch {
      return res.status(403).json({ message: 'Invalid or expired token' });
    }
  }

  // Bypass mode: allow demo-bypass-token or direct unauthenticated demo requests
  const demoRole = req.headers['x-demo-role'] === 'member' ? 'member' : 'librarian';
  req.user = demoRole === 'member'
    ? {
        userId: 'demo_member_001',
        role: 'member',
        memberId: 'U1001',
        name: 'Student Member (Demo)',
        email: 'member@library.com',
      }
    : {
        userId: 'demo_user_001',
        role: 'librarian',
        memberId: 'LIB1001',
        name: 'Admin Librarian (Demo)',
        email: 'admin@library.com',
      };
  next();
};
