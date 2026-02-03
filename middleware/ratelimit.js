module.exports = {
  rateLimit: () => {
    const map = {};
    return (req, res, next) => {
      const { ip } = req;
      if (map[ip] !== undefined) {
        const { time } = map[ip];
        const now = Date.now();
        const times = time.filter((t) => t > now - 60 * 1 * 1000);
        if (times.length >= 5) {
          res.status(429).json({ error: 'too many requests' });
        } else {
          times.push(Date.now());
          map[ip].time = times;
          next();
        }
      } else {
        map[ip] = {
          time: [Date.now()],
        };
        next();
      }
    };
  },
};
