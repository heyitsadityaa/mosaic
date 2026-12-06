package com.mosaic.mobile.overlay

object OverlayEventBus {
  @Volatile
  var listener: ((Map<String, Any?>) -> Unit)? = null

  fun emit(payload: Map<String, Any?>) {
    listener?.invoke(payload)
  }
}
