export function errorHandler(error, req, res, next) {
  if (res.headersSent) {
    next(error);
    return;
  }

  const status = error.message === 'CORS origin denied' ? 403 : error.status || 500;
  const code = status === 403 ? 'CORS_ORIGIN_DENIED' : error.code || 'INTERNAL_SERVER_ERROR';
  const message =
    status === 403
      ? 'This origin is not allowed to access the API.'
      : status >= 500
        ? 'An unexpected server error occurred.'
        : error.message;

  if (status >= 500) {
    console.error(`[error] ${req.method} ${req.path}: ${error.stack || error.message}`);
  }

  res.status(status).json({ success: false, code, message });
}
