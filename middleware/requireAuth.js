module.exports = {
  requireAuth: (req, res, next) => {
    if (!req.cookies.auth_token) {
      res.status(401).json({
        error: 'missing credentials',
      });
      return;
    }

    next();
  },
};
