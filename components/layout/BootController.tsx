"use client"

import { useEffect } from "react"
import { motionConfig } from "@/lib/animations/config"

export function BootController() {
  useEffect(() => {
    const boot = document.getElementById("boot")
    if (!boot) return

    if (document.documentElement.dataset.motion === "reduce") {
      boot.remove()
      return
    }

    const hold = window.setTimeout(() => {
      boot.classList.add("is-leaving")
    }, motionConfig.bootHold)

    const remove = window.setTimeout(() => {
      boot.remove()
    }, motionConfig.bootHold + motionConfig.bootWipe)

    return () => {
      window.clearTimeout(hold)
      window.clearTimeout(remove)
    }
  }, [])

  return null
}
