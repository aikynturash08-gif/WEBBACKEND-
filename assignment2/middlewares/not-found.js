function notFound(req, res, next) {
  const err = new Error(`Route not found: ${req.originalUrl}`);
  err.status = 404;
  err.name = 'NotFound';
  next(err);
}

module.exports = notFound;
