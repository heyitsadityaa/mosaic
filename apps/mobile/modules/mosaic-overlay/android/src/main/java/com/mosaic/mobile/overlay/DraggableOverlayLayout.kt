package com.mosaic.mobile.overlay

import android.content.Context
import android.view.MotionEvent
import android.view.ViewConfiguration
import android.widget.LinearLayout
import kotlin.math.abs

/**
 * A vertical card layout that starts dragging once the finger moves past the
 * touch slop. Children keep receiving normal taps and clicks.
 */
class DraggableOverlayLayout(
  context: Context,
  private val onDragStart: () -> Unit,
  private val onDrag: (Float, Float) -> Unit,
  private val onDragEnd: () -> Unit,
) : LinearLayout(context) {
  private val touchSlop = ViewConfiguration.get(context).scaledTouchSlop
  private var downX = 0f
  private var downY = 0f
  private var dragging = false

  override fun onInterceptTouchEvent(event: MotionEvent): Boolean {
    when (event.actionMasked) {
      MotionEvent.ACTION_DOWN -> beginGesture(event)
      MotionEvent.ACTION_MOVE -> maybeStartDrag(event)
      MotionEvent.ACTION_UP,
      MotionEvent.ACTION_CANCEL,
      -> dragging = false
    }

    return dragging
  }

  override fun onTouchEvent(event: MotionEvent): Boolean {
    when (event.actionMasked) {
      MotionEvent.ACTION_DOWN -> {
        // The card has areas that are not clickable (the title and timer).
        // Consume the gesture so movement over those areas can still drag
        // instead of the window dropping the event stream after ACTION_DOWN.
        beginGesture(event)
        return true
      }

      MotionEvent.ACTION_MOVE -> {
        maybeStartDrag(event)

        if (dragging) {
          onDrag(event.rawX - downX, event.rawY - downY)
        }
      }

      MotionEvent.ACTION_UP,
      MotionEvent.ACTION_CANCEL,
      -> {
        if (dragging) {
          onDragEnd()
        }

        dragging = false
      }
    }

    return true
  }

  private fun beginGesture(event: MotionEvent) {
    downX = event.rawX
    downY = event.rawY
    dragging = false
  }

  private fun maybeStartDrag(event: MotionEvent) {
    if (
      !dragging &&
      (abs(event.rawX - downX) > touchSlop ||
        abs(event.rawY - downY) > touchSlop)
    ) {
      dragging = true
      onDragStart()
    }
  }
}
