package com.mosaic.mobile.overlay

import android.content.Intent
import android.net.Uri
import android.provider.Settings
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition

class MosaicOverlayModule : Module() {
  private val context
    get() = requireNotNull(appContext.reactContext) {
      "React context is not available"
    }

  override fun definition() = ModuleDefinition {
    Name("MosaicOverlay")

    Events("onOverlayAction")

    OnCreate {
      OverlayEventBus.listener = { payload ->
        sendEvent("onOverlayAction", payload)
      }
    }

    OnDestroy {
      OverlayEventBus.listener = null
    }

    Function("canDrawOverlays") {
      Settings.canDrawOverlays(context)
    }

    Function("openOverlaySettings") {
      val intent = Intent(
        Settings.ACTION_MANAGE_OVERLAY_PERMISSION,
        Uri.parse("package:${context.packageName}"),
      ).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)

      context.startActivity(intent)
    }

    Function("startSession") { session: Map<String, Any?>, theme: Map<String, Any?> ->
      val parsedSession = FocusSession.fromMap(session)
      val parsedTheme = OverlayTheme.fromMap(theme)

      if (parsedSession != null) {
        val storage = OverlayStorage(context)
        val existing = storage.getSession()

        if (existing != null && existing.habitId != parsedSession.habitId) {
          finalizeSegment(existing, System.currentTimeMillis())?.let {
            storage.addPendingSegment(it)
          }
        }

        storage.setSession(parsedSession)
        storage.setTheme(parsedTheme)

        OverlayService.start(context, OverlayService.ACTION_START, parsedSession, parsedTheme)
      }
    }

    Function("updateSession") { session: Map<String, Any?> ->
      val parsedSession = FocusSession.fromMap(session)

      if (parsedSession != null) {
        val storage = OverlayStorage(context)
        val existing = storage.getSession()

        // A JS-initiated pause only updates the session. Finalize the running
        // segment here as well so its time is durable even if the JS queue or
        // network request does not survive process death.
        if (
          existing != null &&
          existing.isRunning &&
          existing.segmentId == parsedSession.segmentId &&
          parsedSession.segmentStartedAt == null
        ) {
          val startedAt = existing.segmentStartedAt

          if (startedAt != null) {
            finalizeSegment(
              existing,
              startedAt + parsedSession.pausedElapsedMs,
            )?.let { storage.addPendingSegment(it) }
          }
        }

        storage.setSession(parsedSession)
        OverlayService.start(context, OverlayService.ACTION_UPDATE, parsedSession, null)
      }
    }

    Function("stopSession") { now: Double, segmentId: String? ->
      val storage = OverlayStorage(context)
      val current = storage.getSession()

      if (current != null) {
        if (current.isRunning && segmentId != null) {
          finalizeSegment(current, now.toLong(), segmentId)?.let {
            storage.addPendingSegment(it)
          }
        }

        storage.setSession(null)
      }

      context.stopService(Intent(context, OverlayService::class.java))
    }

    Function("setOverlayVisible") { visible: Boolean ->
      val storage = OverlayStorage(context)
      val current = storage.getSession()

      if (current != null) {
        OverlayService.start(
          context,
          OverlayService.ACTION_SET_VISIBLE,
          null,
          null,
          visible,
        )
      }
    }

    Function("setTheme") { theme: Map<String, Any?> ->
      val storage = OverlayStorage(context)
      val parsedTheme = OverlayTheme.fromMap(theme)

      storage.setTheme(parsedTheme)

      if (storage.getSession() != null) {
        // Pass the theme with the intent so an already-running service
        // updates its in-memory copy instead of re-rendering the old colors.
        OverlayService.start(
          context,
          OverlayService.ACTION_SET_THEME,
          null,
          parsedTheme,
        )
      }
    }

    Function("getPersistedSession") {
      OverlayStorage(context).getSession()?.toMap()
    }

    Function("getPendingSegments") {
      OverlayStorage(context).getPendingSegments().map { it.toMap() }
    }

    Function("enqueueSegments") { segments: List<Map<String, Any?>> ->
      val storage = OverlayStorage(context)

      segments.forEach { segment ->
        FocusSegment.fromMap(segment)?.let { storage.addPendingSegment(it) }
      }
    }

    Function("ackPendingSegments") { ids: List<String> ->
      OverlayStorage(context).ackPendingSegments(ids)
    }

    Function("clearPendingSegments") {
      OverlayStorage(context).clearPendingSegments()
    }
  }
}
