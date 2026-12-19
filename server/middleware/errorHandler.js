export function notFoundHandler(req, res) {
  return res.status(404).json({ error: `Route not found: ${req.method} ${req.path}` })
}

export function errorHandler(error, req, res, next) {
  if (res.headersSent) return next(error)

  if (error.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'Request body contains invalid JSON.' })
  }

  if (error.name === 'ValidationError') {
    const details = Object.values(error.errors || {}).map((item) => item.message)
    return res.status(400).json({ error: 'Application validation failed.', details })
  }

  if (error.name === 'CastError') {
    return res.status(400).json({ error: 'Invalid application id.' })
  }

  console.error('Unhandled API error:', error)
  return res.status(500).json({ error: 'An unexpected server error occurred.' })
}
