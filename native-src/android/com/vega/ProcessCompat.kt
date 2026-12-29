package com.vega

// Process.isAlive, waitFor(timeout) and destroyForcibly arrived in API 26.

fun Process.isRunningCompat(): Boolean = try {
  exitValue()
  false
} catch (_: IllegalThreadStateException) {
  true
}

fun Process.awaitExitCompat(timeoutMs: Long): Boolean {
  val deadline = System.nanoTime() + timeoutMs * 1_000_000L
  while (isRunningCompat()) {
    if (System.nanoTime() >= deadline) return false
    Thread.sleep(50)
  }
  return true
}

fun Process.killCompat() {
  if (android.os.Build.VERSION.SDK_INT >= 26) destroyForcibly() else destroy()
}
