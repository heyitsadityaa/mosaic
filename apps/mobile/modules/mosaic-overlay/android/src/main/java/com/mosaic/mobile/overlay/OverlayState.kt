package com.mosaic.mobile.overlay

import org.json.JSONObject

data class FocusSession(
  val habitId: String,
  val habitName: String,
  val segmentId: String,
  val segmentStartedAt: Long?,
  val pausedElapsedMs: Long,
) {
  val isRunning: Boolean
    get() = segmentStartedAt != null

  fun elapsedMs(now: Long): Long {
    val startedAt = segmentStartedAt ?: return pausedElapsedMs.coerceAtLeast(0L)
    return (now - startedAt).coerceAtLeast(0L)
  }

  fun toJson(): JSONObject = JSONObject().apply {
    put("habitId", habitId)
    put("habitName", habitName)
    put("segmentId", segmentId)
    put("segmentStartedAt", segmentStartedAt ?: JSONObject.NULL)
    put("pausedElapsedMs", pausedElapsedMs)
  }

  fun toMap(): Map<String, Any?> = mapOf(
    "habitId" to habitId,
    "habitName" to habitName,
    "segmentId" to segmentId,
    "segmentStartedAt" to segmentStartedAt,
    "pausedElapsedMs" to pausedElapsedMs,
  )

  companion object {
    fun fromJson(json: JSONObject): FocusSession? {
      val habitId = json.optString("habitId").takeIf { it.isNotEmpty() } ?: return null
      val habitName = json.optString("habitName")
      val segmentId = json.optString("segmentId").takeIf { it.isNotEmpty() } ?: return null
      val segmentStartedAt = if (json.isNull("segmentStartedAt")) {
        null
      } else {
        json.optLong("segmentStartedAt")
      }

      return FocusSession(
        habitId = habitId,
        habitName = habitName,
        segmentId = segmentId,
        segmentStartedAt = segmentStartedAt,
        pausedElapsedMs = json.optLong("pausedElapsedMs", 0L),
      )
    }

    fun fromMap(map: Map<String, Any?>): FocusSession? {
      val habitId = map["habitId"] as? String ?: return null
      val habitName = map["habitName"] as? String ?: ""
      val segmentId = map["segmentId"] as? String ?: return null
      val segmentStartedAt = (map["segmentStartedAt"] as? Number)?.toLong()
      val pausedElapsedMs = (map["pausedElapsedMs"] as? Number)?.toLong() ?: 0L

      return FocusSession(
        habitId = habitId,
        habitName = habitName,
        segmentId = segmentId,
        segmentStartedAt = segmentStartedAt,
        pausedElapsedMs = pausedElapsedMs,
      )
    }
  }
}

data class FocusSegment(
  val id: String,
  val habitId: String,
  val startedAt: Long,
  val endedAt: Long,
  val durationSecs: Int,
) {
  fun toJson(): JSONObject = JSONObject().apply {
    put("id", id)
    put("habitId", habitId)
    put("startedAt", startedAt)
    put("endedAt", endedAt)
    put("durationSecs", durationSecs)
  }

  fun toMap(): Map<String, Any?> = mapOf(
    "id" to id,
    "habitId" to habitId,
    "startedAt" to startedAt,
    "endedAt" to endedAt,
    "durationSecs" to durationSecs,
  )

  companion object {
    fun fromJson(json: JSONObject): FocusSegment? {
      val id = json.optString("id").takeIf { it.isNotEmpty() } ?: return null
      val habitId = json.optString("habitId").takeIf { it.isNotEmpty() } ?: return null

      return FocusSegment(
        id = id,
        habitId = habitId,
        startedAt = json.optLong("startedAt"),
        endedAt = json.optLong("endedAt"),
        durationSecs = json.optInt("durationSecs"),
      )
    }

    fun fromMap(map: Map<String, Any?>): FocusSegment? {
      val id = map["id"] as? String ?: return null
      val habitId = map["habitId"] as? String ?: return null
      val durationSecs = (map["durationSecs"] as? Number)?.toInt() ?: return null

      if (durationSecs < 1) {
        return null
      }

      return FocusSegment(
        id = id,
        habitId = habitId,
        startedAt = (map["startedAt"] as? Number)?.toLong() ?: 0L,
        endedAt = (map["endedAt"] as? Number)?.toLong() ?: 0L,
        durationSecs = durationSecs,
      )
    }
  }
}

data class OverlayTheme(
  val background: String,
  val foreground: String,
  val mutedForeground: String,
  val border: String,
  val accent: String,
  val accentForeground: String,
) {
  fun toJson(): JSONObject = JSONObject().apply {
    put("background", background)
    put("foreground", foreground)
    put("mutedForeground", mutedForeground)
    put("border", border)
    put("accent", accent)
    put("accentForeground", accentForeground)
  }

  companion object {
    val DEFAULT = OverlayTheme(
      background = "#121212",
      foreground = "#ffffff",
      mutedForeground = "#9c9c9c",
      border = "#1f1f1f",
      accent = "#ffffff",
      accentForeground = "#000000",
    )

    fun fromJson(json: JSONObject): OverlayTheme = OverlayTheme(
      background = json.optString("background", DEFAULT.background),
      foreground = json.optString("foreground", DEFAULT.foreground),
      mutedForeground = json.optString("mutedForeground", DEFAULT.mutedForeground),
      border = json.optString("border", DEFAULT.border),
      accent = json.optString("accent", DEFAULT.accent),
      accentForeground = json.optString("accentForeground", DEFAULT.accentForeground),
    )

    fun fromMap(map: Map<String, Any?>): OverlayTheme = OverlayTheme(
      background = map["background"] as? String ?: DEFAULT.background,
      foreground = map["foreground"] as? String ?: DEFAULT.foreground,
      mutedForeground = map["mutedForeground"] as? String ?: DEFAULT.mutedForeground,
      border = map["border"] as? String ?: DEFAULT.border,
      accent = map["accent"] as? String ?: DEFAULT.accent,
      accentForeground = map["accentForeground"] as? String ?: DEFAULT.accentForeground,
    )
  }
}

fun finalizeSegment(session: FocusSession, endedAt: Long, segmentId: String = session.segmentId): FocusSegment? {
  val startedAt = session.segmentStartedAt ?: return null
  val elapsedMs = (endedAt - startedAt).coerceAtLeast(0L)
  val durationSecs = (elapsedMs / 1000L).toInt()

  if (durationSecs < 1) {
    return null
  }

  return FocusSegment(
    id = segmentId,
    habitId = session.habitId,
    startedAt = startedAt,
    endedAt = endedAt,
    durationSecs = durationSecs,
  )
}

fun formatElapsed(elapsedMs: Long): String {
  val totalSeconds = (elapsedMs / 1000L).coerceAtLeast(0L)
  val hours = totalSeconds / 3600L
  val minutes = (totalSeconds % 3600L) / 60L
  val seconds = totalSeconds % 60L

  return if (hours > 0) {
    String.format(java.util.Locale.US, "%d:%02d:%02d", hours, minutes, seconds)
  } else {
    String.format(java.util.Locale.US, "%02d:%02d", minutes, seconds)
  }
}
