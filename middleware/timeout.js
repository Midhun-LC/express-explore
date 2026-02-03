module.exports = {
  timeout: (req, res, next) => {
    const timer = setTimeout(() => {
      if (!res.headersSent) {
        return res
          .status(504)
          .json({ error: 'request took too long to resolve', url: req.url });
      }

      return;
    }, 2000);

    res.on('finish', () => {
      clearTimeout(timer);
    });

    next();
  },
};
