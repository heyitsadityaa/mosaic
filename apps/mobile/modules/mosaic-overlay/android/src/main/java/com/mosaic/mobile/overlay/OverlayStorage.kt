package com.mosaic.mobile.overlay

import android.content.Context
import org.json.JSONArray
import org.json.JSONObject

class OverlayStorage(context: Context) {
  private val preferences = context.getSharedPreferences(
    "mosaic_focus_overlay",
    Context.MODE_PRIVATE,
  )

  @Synchronized
  fun getSession(): FocusSession? {
    val raw = preferences.getString(KEY_SESSION, null) ?: return null

    return try {
      FocusSession.fromJson(JSONObject(raw))
    } catch (_: Exception) {
      null
    }
  }

  @Synchronized
  fun setSession(session: FocusSession?) {
    val editor = preferences.edit()

    if (session == null) {
      editor.remove(KEY_SESSION)
    } else {
      editor.putString(KEY_SESSION, session.toJson().toString())
    }

    editor.apply()
  }

  @Synchronized
  fun getTheme(): OverlayTheme {
    val raw = preferences.getString(KEY_THEME, null) ?: return OverlayTheme.DEFAULT

    return try {
      OverlayTheme.fromJson(JSONObject(raw))
    } catch (_: Exception) {
      OverlayTheme.DEFAULT
    }
  }

  @Synchronized
  fun setTheme(theme: OverlayTheme) {
    preferences.edit().putString(KEY_THEME, theme.toJson().toString()).apply()
  }

  @Synchronized
  fun getPendingSegments(): List<FocusSegment> {
    val raw = preferences.getString(KEY_PENDING, null) ?: return emptyList()

    return try {
      val array = JSONArray(raw)
      (0 until array.length()).mapNotNull { index ->
        FocusSegment.fromJson(array.getJSONObject(index))
      }
    } catch (_: Exception) {
      emptyList()
    }
  }

  @Synchronized
  fun addPendingSegment(segment: FocusSegment) {
    val segments = getPendingSegments().toMutableList()

    if (segments.none { it.id == segment.id }) {
      segments.add(segment)
      setPendingSegments(segments)
    }
  }

  @Synchronized
  fun ackPendingSegments(ids: List<String>) {
    if (ids.isEmpty()) {
      return
    }

    val idSet = ids.toSet()
    setPendingSegments(getPendingSegments().filterNot { it.id in idSet })
  }

  @Synchronized
  fun clearPendingSegments() {
    preferences.edit().remove(KEY_PENDING).apply()
  }

  @Synchronized
  fun getOverlayPosition(): Pair<Int, Int>? {
    if (!preferences.contains(KEY_OVERLAY_X) || !preferences.contains(KEY_OVERLAY_Y)) {
      return null
    }

    return Pair(
      preferences.getInt(KEY_OVERLAY_X, 0),
      preferences.getInt(KEY_OVERLAY_Y, 0),
    )
  }

  @Synchronized
  fun setOverlayPosition(x: Int, y: Int) {
    preferences.edit()
      .putInt(KEY_OVERLAY_X, x)
      .putInt(KEY_OVERLAY_Y, y)
      .apply()
  }

  private fun setPendingSegments(segments: List<FocusSegment>) {
    if (segments.isEmpty()) {
      preferences.edit().remove(KEY_PENDING).apply()
      return
    }

    val array = JSONArray()
    segments.forEach { array.put(it.toJson()) }
    preferences.edit().putString(KEY_PENDING, array.toString()).apply()
  }

  private companion object {
    const val KEY_SESSION = "session"
    const val KEY_THEME = "theme"
    const val KEY_PENDING = "pending_segments"
    const val KEY_OVERLAY_X = "overlay_x"
    const val KEY_OVERLAY_Y = "overlay_y"
  }
}
