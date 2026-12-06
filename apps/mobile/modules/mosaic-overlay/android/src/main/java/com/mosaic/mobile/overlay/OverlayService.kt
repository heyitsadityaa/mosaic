package com.mosaic.mobile.overlay

import android.annotation.SuppressLint
import android.app.Notification
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.app.Service
import android.content.Context
import android.content.Intent
import android.content.pm.ServiceInfo
import android.graphics.Color
import android.graphics.PixelFormat
import android.graphics.Rect
import android.graphics.Typeface
import android.graphics.drawable.GradientDrawable
import android.net.Uri
import android.os.Build
import android.os.Handler
import android.os.IBinder
import android.os.Looper
import android.provider.Settings
import android.text.TextUtils
import android.util.DisplayMetrics
import android.util.TypedValue
import android.view.Gravity
import android.view.View
import android.view.WindowManager
import android.widget.LinearLayout
import android.widget.TextView
import androidx.core.app.NotificationCompat
import androidx.core.app.NotificationManagerCompat
import androidx.core.content.ContextCompat
import org.json.JSONObject
import java.util.UUID
import kotlin.math.roundToInt

class OverlayService : Service() {
  private lateinit var storage: OverlayStorage
  private lateinit var windowManager: WindowManager

  private var session: FocusSession? = null
  private var theme = OverlayTheme.DEFAULT
  private var overlayVisible = false

  private var overlayView: View? = null
  private var overlayParams: WindowManager.LayoutParams? = null
  private var timerView: TextView? = null

  private var dragStartX = 0
  private var dragStartY = 0

  private val handler = Handler(Looper.getMainLooper())
  private val ticker = object : Runnable {
    override fun run() {
      updateClock()
      handler.postDelayed(this, 500L)
    }
  }

  override fun onCreate() {
    super.onCreate()
    storage = OverlayStorage(this)
    theme = storage.getTheme()
    windowManager = getSystemService(Context.WINDOW_SERVICE) as WindowManager
    createNotificationChannel()
  }

  override fun onStartCommand(
    intent: Intent?,
    flags: Int,
    startId: Int,
  ): Int {
    val action = intent?.action
    val sessionExtra = intent
      ?.getStringExtra(EXTRA_SESSION)
      ?.let { raw ->
        runCatching { FocusSession.fromJson(JSONObject(raw)) }.getOrNull()
      }
    val themeExtra = intent
      ?.getStringExtra(EXTRA_THEME)
      ?.let { raw ->
        runCatching { OverlayTheme.fromJson(JSONObject(raw)) }.getOrNull()
      }

    themeExtra?.let {
      theme = it
      storage.setTheme(it)
    }

    if (action == ACTION_RESTORE || action == null) {
      session = storage.getSession()
      // A sticky service restart has no intent. The session was already
      // running, so bring the overlay back instead of leaving only the
      // notification behind.
      overlayVisible = true
    } else {
      session = sessionExtra ?: storage.getSession()
    }

    if (action == ACTION_SET_VISIBLE) {
      overlayVisible = intent?.getBooleanExtra(EXTRA_VISIBLE, false) == true
    }

    if (action == ACTION_START || action == ACTION_UPDATE) {
      session?.let { storage.setSession(it) }
    }

    val current = session

    if (current == null) {
      stopSelf()
      return START_NOT_STICKY
    }

    ensureForeground()

    when (action) {
      ACTION_PAUSE -> pauseSession()
      ACTION_RESUME -> resumeSession()
      ACTION_CLOSE -> {
        closeSession()
        return START_NOT_STICKY
      }

      else -> {
        renderOverlay()
      }
    }

    return START_STICKY
  }

  override fun onTaskRemoved(rootIntent: Intent?) {
    val current = session ?: storage.getSession()
    val segment = current?.let {
      finalizeSegment(it, System.currentTimeMillis())
    }

    segment?.let { storage.addPendingSegment(it) }

    storage.setSession(null)
    session = null
    overlayVisible = false
    removeOverlay()

    if (segment != null) {
      // Keep a live JS runtime in sync when the task is swiped away. The
      // pending segment is already stored so the time survives even if the
      // event cannot be delivered before the process dies.
      OverlayEventBus.emit(
        mapOf(
          "action" to "close",
          "segment" to segment.toMap(),
        ),
      )
    }

    stopForegroundCompat()
    stopSelf()
    super.onTaskRemoved(rootIntent)
  }

  override fun onDestroy() {
    handler.removeCallbacks(ticker)
    removeOverlay()
    super.onDestroy()
  }

  override fun onBind(intent: Intent?): IBinder? = null

  private fun startTicker() {
    handler.removeCallbacks(ticker)
    handler.post(ticker)
  }

  private fun updateClock() {
    val current = session ?: return
    val timer = timerView ?: return

    timer.text = formatElapsed(current.elapsedMs(System.currentTimeMillis()))
    // The notification timer is a native Chronometer (see
    // buildNotification); SystemUI updates it every second on its own, so
    // the ticker only drives the on-screen overlay.
  }

  private fun pauseSession() {
    val current = session ?: storage.getSession() ?: return

    if (!current.isRunning) {
      return
    }

    val now = System.currentTimeMillis()
    val startedAt = current.segmentStartedAt ?: return
    val elapsedMs = (now - startedAt).coerceAtLeast(0L)
    val segment = finalizeSegment(current, now)
    val next = current.copy(
      segmentStartedAt = null,
      pausedElapsedMs = elapsedMs,
    )

    session = next
    storage.setSession(next)
    segment?.let { storage.addPendingSegment(it) }

    renderOverlay()
    updateNotification()

    OverlayEventBus.emit(
      mapOf(
        "action" to "pause",
        "habitId" to next.habitId,
        "habitName" to next.habitName,
        "segmentId" to next.segmentId,
        "segment" to segment?.toMap(),
        "elapsedMs" to elapsedMs,
      ),
    )
  }

  private fun resumeSession() {
    val current = session ?: storage.getSession() ?: return

    if (current.isRunning) {
      return
    }

    val now = System.currentTimeMillis()
    val next = current.copy(
      segmentId = newSegmentId(),
      segmentStartedAt = now,
      pausedElapsedMs = 0L,
    )

    session = next
    storage.setSession(next)
    renderOverlay()
    updateNotification()

    OverlayEventBus.emit(
      mapOf(
        "action" to "resume",
        "habitId" to next.habitId,
        "habitName" to next.habitName,
        "segmentId" to next.segmentId,
        "resumedAt" to now,
      ),
    )
  }

  private fun closeSession() {
    val current = session ?: storage.getSession()
    val segment = current?.let {
      finalizeSegment(it, System.currentTimeMillis())
    }

    segment?.let { storage.addPendingSegment(it) }
    storage.setSession(null)
    session = null
    overlayVisible = false
    removeOverlay()

    OverlayEventBus.emit(
      mapOf(
        "action" to "close",
        "segment" to segment?.toMap(),
      ),
    )

    stopForegroundCompat()
    stopSelf()
  }

  private fun ensureForeground() {
    val current = session ?: return
    val notification = buildNotification(current)

    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.UPSIDE_DOWN_CAKE) {
      startForeground(
        NOTIFICATION_ID,
        notification,
        ServiceInfo.FOREGROUND_SERVICE_TYPE_SPECIAL_USE,
      )
    } else {
      startForeground(NOTIFICATION_ID, notification)
    }
  }

  @SuppressLint("MissingPermission")
  private fun updateNotification() {
    val current = session ?: return

    runCatching {
      NotificationManagerCompat.from(this).notify(
        NOTIFICATION_ID,
        buildNotification(current),
      )
    }
  }

  private fun buildNotification(current: FocusSession): Notification {
    val now = System.currentTimeMillis()
    val isRunning = current.isRunning
    val title = current.habitName.ifBlank { "Focus session" }
    val elapsedMs = current.elapsedMs(now)
    val text = if (isRunning) {
      "Focus session in progress"
    } else {
      "${formatElapsed(elapsedMs)} paused"
    }
    // While running, the notification's time field is a native Chronometer
    // anchored at the segment start. SystemUI ticks it every second without
    // the service reposting, so the elapsed time does not appear to jump
    // only when the shade is opened.
    val builder = NotificationCompat.Builder(this, CHANNEL_ID)
      .setSmallIcon(R.drawable.ic_focus_timer)
      .setContentTitle(title)
      .setContentText(text)
      .setContentIntent(
        PendingIntent.getActivity(
          this,
          current.habitId.hashCode(),
          openAppIntent(current.habitId),
          PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE,
        ),
      )
      .setOngoing(true)
      .setOnlyAlertOnce(true)
      .setSilent(true)
      .setShowWhen(isRunning)
      .setWhen(if (isRunning) now - elapsedMs else 0L)
      .setUsesChronometer(isRunning)
      .setCategory(NotificationCompat.CATEGORY_SERVICE)
      .setPriority(NotificationCompat.PRIORITY_LOW)
      .setVisibility(NotificationCompat.VISIBILITY_PUBLIC)
      .addAction(
        if (isRunning) R.drawable.ic_focus_pause else R.drawable.ic_focus_play,
        if (isRunning) "Pause" else "Resume",
        servicePendingIntent(
          if (isRunning) ACTION_PAUSE else ACTION_RESUME,
          1,
        ),
      )
      .addAction(
        R.drawable.ic_focus_stop,
        "Stop",
        servicePendingIntent(ACTION_CLOSE, 2),
      )

    return builder.build()
  }

  private fun servicePendingIntent(
    action: String,
    requestCode: Int,
  ): PendingIntent {
    val intent = Intent(this, OverlayService::class.java).setAction(action)

    return PendingIntent.getService(
      this,
      requestCode,
      intent,
      PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE,
    )
  }

  private fun openAppIntent(habitId: String): Intent {
    val launch = packageManager.getLaunchIntentForPackage(packageName)
      ?: Intent(Intent.ACTION_MAIN)

    launch.action = Intent.ACTION_VIEW
    launch.data = Uri.parse("$DEEP_LINK_SCHEME://habits/$habitId")
    launch.addFlags(
      Intent.FLAG_ACTIVITY_NEW_TASK or
        Intent.FLAG_ACTIVITY_SINGLE_TOP or
        Intent.FLAG_ACTIVITY_CLEAR_TOP,
    )

    return launch
  }

  private fun openApp() {
    val current = session ?: return

    runCatching { startActivity(openAppIntent(current.habitId)) }

    overlayVisible = false
    renderOverlay()
  }

  private fun createNotificationChannel() {
    if (Build.VERSION.SDK_INT < Build.VERSION_CODES.O) {
      return
    }

    val manager = getSystemService(NotificationManager::class.java)
    val channel = NotificationChannel(
      CHANNEL_ID,
      "Focus session",
      NotificationManager.IMPORTANCE_LOW,
    ).apply {
      description = "Shows the running focus timer"
      setShowBadge(false)
      enableLights(false)
      enableVibration(false)
      setSound(null, null)
    }

    manager.createNotificationChannel(channel)
  }

  private fun renderOverlay() {
    val current = session

    if (
      current == null ||
      !overlayVisible ||
      !Settings.canDrawOverlays(this)
    ) {
      removeOverlay()
      return
    }

    removeOverlay()

    val params = createLayoutParams()
    val view = buildOverlayView(current)

    overlayView = view
    overlayParams = params

    try {
      windowManager.addView(view, params)
      view.post { clampOverlay() }
      startTicker()
    } catch (_: Exception) {
      overlayView = null
      overlayParams = null
    }
  }

  private fun removeOverlay() {
    handler.removeCallbacks(ticker)

    val view = overlayView ?: return

    overlayView = null
    overlayParams = null
    timerView = null
    runCatching { windowManager.removeView(view) }
  }

  private fun createLayoutParams(): WindowManager.LayoutParams {
    val bounds = screenBounds()
    val width = dp(232)
    val stored = storage.getOverlayPosition()
    val x = stored?.first ?: (bounds.width() - width - dp(16))
    val y = stored?.second ?: dp(96)
    val type = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
      WindowManager.LayoutParams.TYPE_APPLICATION_OVERLAY
    } else {
      @Suppress("DEPRECATION")
      WindowManager.LayoutParams.TYPE_PHONE
    }

    return WindowManager.LayoutParams(
      width,
      WindowManager.LayoutParams.WRAP_CONTENT,
      type,
      WindowManager.LayoutParams.FLAG_NOT_FOCUSABLE or
        WindowManager.LayoutParams.FLAG_NOT_TOUCH_MODAL,
      PixelFormat.TRANSLUCENT,
    ).apply {
      gravity = Gravity.TOP or Gravity.START
      this.x = x.coerceAtLeast(0)
      this.y = y.coerceAtLeast(0)
    }
  }

  private fun buildOverlayView(current: FocusSession): View {
    val foreground = parseColor(theme.foreground, Color.WHITE)
    val muted = parseColor(theme.mutedForeground, Color.LTGRAY)
    val accent = parseColor(theme.accent, Color.WHITE)
    val accentForeground = parseColor(theme.accentForeground, Color.BLACK)
    val isRunning = current.isRunning

    val layout = DraggableOverlayLayout(
      context = this,
      onDragStart = {
        dragStartX = overlayParams?.x ?: 0
        dragStartY = overlayParams?.y ?: 0
      },
      onDrag = { dx, dy -> moveOverlay(dx, dy) },
      onDragEnd = { persistOverlayPosition() },
    ).apply {
      orientation = LinearLayout.VERTICAL
      setPadding(dp(14), dp(12), dp(14), dp(14))
      background = cardBackground()
      elevation = dp(10).toFloat()
    }

    val header = LinearLayout(this).apply {
      orientation = LinearLayout.HORIZONTAL
      gravity = Gravity.TOP
    }
    val titles = LinearLayout(this).apply {
      orientation = LinearLayout.VERTICAL
      layoutParams = LinearLayout.LayoutParams(
        0,
        LinearLayout.LayoutParams.WRAP_CONTENT,
        1f,
      )
    }
    val label = textView("FOCUS SESSION", 9f, muted).apply {
      letterSpacing = 0.12f
    }
    val name = textView(
      current.habitName.ifBlank { "Focus session" },
      14f,
      foreground,
      bold = true,
    ).apply {
      maxLines = 1
      ellipsize = TextUtils.TruncateAt.END
    }

    titles.addView(label)
    titles.addView(name)
    header.addView(titles)

    val close = textView("\u00d7", 22f, muted).apply {
      gravity = Gravity.CENTER
      setPadding(dp(10), 0, 0, dp(2))
      contentDescription = "Close focus session"
      isClickable = true
      setOnClickListener { closeSession() }
    }
    header.addView(close)
    layout.addView(header)

    timerView = textView(
      formatElapsed(current.elapsedMs(System.currentTimeMillis())),
      28f,
      foreground,
      bold = true,
    ).apply {
      typeface = Typeface.create(Typeface.MONOSPACE, Typeface.BOLD)
      setPadding(0, dp(6), 0, 0)
    }
    layout.addView(timerView)

    val status = textView(
      if (isRunning) "RUNNING" else "PAUSED",
      9f,
      muted,
    ).apply {
      letterSpacing = 0.14f
      setPadding(0, dp(3), 0, 0)
    }
    layout.addView(status)

    val actions = LinearLayout(this).apply {
      orientation = LinearLayout.HORIZONTAL
      gravity = Gravity.CENTER_VERTICAL
      setPadding(0, dp(12), 0, 0)
    }
    val toggle = textView(
      if (isRunning) "Pause" else "Resume",
      12f,
      accentForeground,
      bold = true,
    ).apply {
      gravity = Gravity.CENTER
      setPadding(dp(14), dp(7), dp(14), dp(7))
      background = pillBackground(accent)
      contentDescription = if (isRunning) {
        "Pause focus session"
      } else {
        "Resume focus session"
      }
      isClickable = true
      setOnClickListener {
        if (session?.isRunning == true) {
          pauseSession()
        } else {
          resumeSession()
        }
      }
    }
    actions.addView(toggle)
    actions.addView(
      View(this).apply {
        layoutParams = LinearLayout.LayoutParams(0, 1, 1f)
      },
    )

    val open = textView("Open \u2192", 12f, foreground, bold = true).apply {
      gravity = Gravity.CENTER
      setPadding(dp(8), dp(7), 0, dp(7))
      contentDescription = "Open habit"
      isClickable = true
      setOnClickListener { openApp() }
    }
    actions.addView(open)
    layout.addView(actions)

    return layout
  }

  private fun moveOverlay(dx: Float, dy: Float) {
    val params = overlayParams ?: return
    val view = overlayView ?: return
    val bounds = screenBounds()
    val maxX = (bounds.width() - view.width).coerceAtLeast(0)
    val maxY = (bounds.height() - view.height).coerceAtLeast(0)

    params.x = (dragStartX + dx.toInt()).coerceIn(0, maxX)
    params.y = (dragStartY + dy.toInt()).coerceIn(0, maxY)
    runCatching { windowManager.updateViewLayout(view, params) }
  }

  private fun clampOverlay() {
    val params = overlayParams ?: return
    val view = overlayView ?: return

    if (view.width == 0 || view.height == 0) {
      return
    }

    val bounds = screenBounds()
    params.x = params.x.coerceIn(
      0,
      (bounds.width() - view.width).coerceAtLeast(0),
    )
    params.y = params.y.coerceIn(
      0,
      (bounds.height() - view.height).coerceAtLeast(0),
    )
    runCatching { windowManager.updateViewLayout(view, params) }
  }

  private fun persistOverlayPosition() {
    val params = overlayParams ?: return
    storage.setOverlayPosition(params.x, params.y)
  }

  private fun screenBounds(): Rect {
    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) {
      return windowManager.currentWindowMetrics.bounds
    }

    val metrics = DisplayMetrics()

    @Suppress("DEPRECATION")
    windowManager.defaultDisplay.getMetrics(metrics)

    return Rect(0, 0, metrics.widthPixels, metrics.heightPixels)
  }

  private fun cardBackground(): GradientDrawable =
    GradientDrawable().apply {
      shape = GradientDrawable.RECTANGLE
      cornerRadius = dp(18).toFloat()
      setColor(parseColor(theme.background, Color.BLACK))
      setStroke(dp(1), parseColor(theme.border, Color.DKGRAY))
    }

  private fun pillBackground(fill: Int): GradientDrawable =
    GradientDrawable().apply {
      shape = GradientDrawable.RECTANGLE
      cornerRadius = dp(999).toFloat()
      setColor(fill)
    }

  private fun textView(
    value: String,
    sizeSp: Float,
    color: Int,
    bold: Boolean = false,
  ): TextView = TextView(this).apply {
    text = value
    setTextSize(TypedValue.COMPLEX_UNIT_SP, sizeSp)
    setTextColor(color)
    includeFontPadding = false
    typeface = if (bold) {
      Typeface.create(Typeface.DEFAULT, Typeface.BOLD)
    } else {
      Typeface.DEFAULT
    }
  }

  private fun parseColor(value: String, fallback: Int): Int =
    runCatching { Color.parseColor(value) }.getOrDefault(fallback)

  private fun dp(value: Int): Int =
    (value * resources.displayMetrics.density).roundToInt()

  private fun newSegmentId(): String =
    "${System.currentTimeMillis().toString(36)}-${
      UUID.randomUUID().toString().replace("-", "").take(8)
    }"

  private fun stopForegroundCompat() {
    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.N) {
      stopForeground(STOP_FOREGROUND_REMOVE)
    } else {
      @Suppress("DEPRECATION")
      stopForeground(true)
    }
  }

  companion object {
    const val ACTION_START = "com.mosaic.mobile.overlay.START"
    const val ACTION_UPDATE = "com.mosaic.mobile.overlay.UPDATE"
    const val ACTION_SET_VISIBLE = "com.mosaic.mobile.overlay.SET_VISIBLE"
    const val ACTION_SET_THEME = "com.mosaic.mobile.overlay.SET_THEME"
    const val ACTION_PAUSE = "com.mosaic.mobile.overlay.PAUSE"
    const val ACTION_RESUME = "com.mosaic.mobile.overlay.RESUME"
    const val ACTION_CLOSE = "com.mosaic.mobile.overlay.CLOSE"
    const val ACTION_RESTORE = "com.mosaic.mobile.overlay.RESTORE"

    private const val CHANNEL_ID = "focus_session"
    private const val NOTIFICATION_ID = 4801
    private const val EXTRA_SESSION = "session"
    private const val EXTRA_THEME = "theme"
    private const val EXTRA_VISIBLE = "visible"
    private const val DEEP_LINK_SCHEME = "com.mosaic.mobile"

    fun start(
      context: Context,
      action: String,
      session: FocusSession?,
      theme: OverlayTheme?,
      visible: Boolean = false,
    ) {
      val intent = Intent(context, OverlayService::class.java).setAction(action)

      session?.let {
        intent.putExtra(EXTRA_SESSION, it.toJson().toString())
      }
      theme?.let {
        intent.putExtra(EXTRA_THEME, it.toJson().toString())
      }
      intent.putExtra(EXTRA_VISIBLE, visible)

      try {
        ContextCompat.startForegroundService(context, intent)
      } catch (_: Exception) {
        runCatching { context.startService(intent) }
      }
    }
  }
}
