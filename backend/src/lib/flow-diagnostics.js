function redact(value) {
  if (value === undefined || value === null) return value;

  return String(value)
    .replace(/Bearer\s+\S+/gi, "Bearer [REDACTED]")
    .replace(/(authorization|token|secret|api[_-]?key)(\s*[:=]\s*)[^\s,;]+/gi, "$1$2[REDACTED]");
}

function safeMessage(error) {
  if (error instanceof Error) return redact(error.message);

  if (typeof error === "object") {
    if (typeof error.message === "string") return redact(error.message);
    try {
      return redact(JSON.stringify(error));
    } catch {
      return "Error no serializable";
    }
  }

  return redact(error);
}

function errorSummary(error) {
  if (!error) return undefined;

  const summary = {
    name: typeof error.name === "string"
      ? error.name
      : typeof error.code === "string"
        ? "SupabaseError"
        : "Error",
    message: safeMessage(error)
  };

  if (error.code !== undefined) summary.code = redact(error.code);
  if (error.details !== undefined) summary.details = redact(error.details);
  if (error.hint !== undefined) summary.hint = redact(error.hint);
  if (error.status !== undefined) summary.status = error.status;
  if (error.statusCode !== undefined) summary.statusCode = error.statusCode;

  return summary;
}

export function logFlowError(prefix, stage, error) {
  console.error(prefix, {
    ...errorSummary(error),
    ...(error?.cause ? { cause: errorSummary(error.cause) } : {}),
    stage
  });
}
