function requestLogger(req, res, next) {
  const startTime = process.hrtime.bigint();

  res.on('finish', () => {
    const durationNs = process.hrtime.bigint() - startTime;
    const durationMs = (Number(durationNs) / 1e6).toFixed(2);
    console.log(
      `[${req.method}] [${req.originalUrl}] [${res.statusCode}] [${durationMs} ms]`
    );
  });

  next();
}

module.exports = requestLogger;
