import { StyleProvider } from "@ant-design/cssinjs"
import { SmileOutlined } from "@ant-design/icons"
import { Button, Flex, Form, Image, Input, message, Modal } from "antd"
// import styleText from "data-text:~contents/index.css"
// import antdResetCssText from "data-text:antd/dist/reset.css"
import dayjs from "dayjs"
import type { PlasmoCSConfig, PlasmoGetShadowHostId } from "plasmo"
import { useEffect, useRef, useState } from "react"

import useDebounce from "~hooks/useDebounce"
import { BASE_URL } from "~store/Global"
import { ThemeAntd } from "~theme"
import { edgeIsChrome } from "~utils"

export const config: PlasmoCSConfig = {
  matches: ["https://www.xiaohongshu.com/explore/*"]
}

const HOST_ID = "engage-csui"

export const getShadowHostId: PlasmoGetShadowHostId = () => HOST_ID

// export const getStyle = () => {
//   const style = document.createElement("style")
//   style.textContent = styleText
//   return style
// }

// 插入到页面中的元素
export const getInlineAnchor = () => {
  return document.querySelector(
    ".interaction-container .author-wrapper .note-detail-follow-btn"
  )
}

// watch page ui change，then reset ui position
export const watchOverlayAnchor = (updatePosition) => {
  const interval = setInterval(() => {
    updatePosition()
  }, 420)
  return () => clearInterval(interval)
}

export const mountShadowHost = ({ anchor, shadowHost }) => {
  anchor!.element!.insertBefore(shadowHost!, anchor!.element!.firstChild)

  // 修改关注按钮的样式和父类的样式
  const oDiv = document.querySelector(
    ".interaction-container .author-wrapper .note-detail-follow-btn"
  ) as HTMLElement | null
  if (oDiv) {
    oDiv.style.display = "flex"

    const sonDiv = oDiv.querySelector(".follow-button") as HTMLElement | null
    if (sonDiv) {
      sonDiv.style.transform = "scale(0.8)"
    }
  }
}

const EngageOverlay = () => {
  return <ThemeAntd></ThemeAntd>
}

export default EngageOverlay
