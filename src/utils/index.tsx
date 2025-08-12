import { message } from "./AntdGlobal"

// 复制
export const handleCopyText = (text) => {
  if (!text || text === "") {
    message.error("复制内容不能为空")
    return
  }

  document.addEventListener("copy", function (e) {
    e.clipboardData.setData("text/plain", text)
    e.preventDefault()
  })
  document.execCommand("copy")
  message.success("复制成功")
}

// 获取当前的浏览器

// 判断浏览器是 chrome 还是 edge
export const edgeIsChrome = () => {
  // 获取用户代理字符串
  const userAgent = navigator.userAgent

  // 判断是否为Edge浏览器
  const isEdge = /Edg\/\d+/.test(userAgent)

  // 判断是否为Chrome浏览器
  const isChrome = /Chrome\/\d+/.test(userAgent) && !isEdge

  // 输出结果
  if (isEdge) {
    return "edge"
  } else if (isChrome) {
    return "chrome"
  } else {
    return "null"
  }
}
