package com.vega

import android.app.Activity
import android.app.Application
import android.content.Context
import android.content.Intent
import android.graphics.Color
import android.os.Build
import android.os.Bundle
import android.util.Log
import android.widget.ScrollView
import android.widget.TextView
import java.io.File
import kotlin.system.exitProcess

/** Shows uncaught errors on screen, for devices where logcat is out of reach. */
object CrashReporter {
  const val EXTRA_REPORT = "report"

  fun install(app: Application) {
    val process = try {
      File("/proc/self/cmdline").readText().trim { it <= ' ' }
    } catch (_: Exception) { "" }
    if (process.endsWith(":crash")) return
    Thread.setDefaultUncaughtExceptionHandler { thread, error ->
      try {
        // Root causes come last in a stack trace, so list them first.
        val causes = generateSequence(error) { it.cause }.take(8).toList().asReversed()
        val report = "Android ${Build.VERSION.RELEASE} (API ${Build.VERSION.SDK_INT}) " +
          "${Build.SUPPORTED_ABIS.joinToString()}\nprocess=$process thread=${thread.name}\n\n" +
          causes.joinToString("\n") { it.toString().take(600) } +
          "\n\n" + Log.getStackTraceString(error)
        Log.e("VegaCrash", report)
        app.getExternalFilesDir(null)?.let { File(it, "crash.txt").writeText(report) }
        app.startActivity(
          Intent(app, CrashReportActivity::class.java)
            .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_CLEAR_TASK)
            .putExtra(EXTRA_REPORT, report.take(20000)),
        )
      } finally {
        android.os.Process.killProcess(android.os.Process.myPid())
        exitProcess(10)
      }
    }
  }
}

class CrashReportActivity : Activity() {
  override fun onCreate(savedInstanceState: Bundle?) {
    super.onCreate(savedInstanceState)
    val text = TextView(this).apply {
      this.text = intent.getStringExtra(CrashReporter.EXTRA_REPORT) ?: "No report"
      textSize = 14f
      setTextColor(Color.WHITE)
      setPadding(48, 48, 48, 48)
    }
    setContentView(ScrollView(this).apply {
      setBackgroundColor(Color.BLACK)
      isFocusable = true
      addView(text)
      requestFocus()
    })
  }
}
