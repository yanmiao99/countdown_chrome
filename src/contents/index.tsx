import { StyleProvider } from "@ant-design/cssinjs"
import { CloseOutlined, HeartOutlined } from "@ant-design/icons"
import { Button, message } from "antd"
import dayjs from "dayjs"
import type { PlasmoCSConfig, PlasmoGetShadowHostId } from "plasmo"
import { useEffect, useState } from "react"

import { ThemeAntd } from "~theme"

export const config: PlasmoCSConfig = {
  matches: ["<all_urls>"]
}

const HOST_ID = "engage-csui"

export const getShadowHostId: PlasmoGetShadowHostId = () => HOST_ID

// export const getStyle = () => {
//   const style = document.createElement("style")
//   style.textContent = styleText
//   return style
// }

// 健康提醒悬浮窗
const HealthReminderWindow = () => {
  const [isVisible, setIsVisible] = useState(false)
  const [settings, setSettings] = useState(null)
  const [messageApi, contextHolder] = message.useMessage()
  const [autoCloseTimer, setAutoCloseTimer] = useState(null)

  // 获取设置
  const getSettings = async () => {
    try {
      const result = await chrome.storage.local.get(["fishingSettings"])
      if (result.fishingSettings) {
        setSettings(result.fishingSettings)
      }
    } catch (error) {
      console.error("获取设置失败:", error)
    }
  }

  // 获取当前工作日的下班时间
  const getCurrentWorkEndTime = () => {
    if (!settings) return null

    const now = dayjs()
    const dayOfWeek = now.day() // 0=周日, 1=周一, ..., 6=周六

    // 转换为我们的格式 (1=周一, 2=周二, ..., 7=周日)
    const dayKey = dayOfWeek === 0 ? "7" : dayOfWeek.toString()

    // 优先使用每日自定义时间，否则使用默认时间
    const workEndTime =
      settings.dailyWorkTimes[dayKey] || settings.workEndTime || "18:00"

    return dayjs().format("YYYY-MM-DD") + " " + workEndTime
  }

  // 检查是否在工作时间内
  const isWorkingTime = () => {
    const now = dayjs()
    const workStart = dayjs().hour(9).minute(0).second(0) // 早上9点
    const workEndTime = getCurrentWorkEndTime()
    const workEnd = workEndTime
      ? dayjs(workEndTime)
      : dayjs().hour(18).minute(0).second(0)

    return now.isAfter(workStart) && now.isBefore(workEnd)
  }

  // 检查是否应该显示提醒
  const shouldShowReminder = () => {
    if (!settings || !settings.healthReminderEnabled) return false
    if (!isWorkingTime()) return false

    const now = dayjs()
    // 每小时的整点显示提醒
    return now.minute() === 0 && now.second() === 0
  }

  // 关闭悬浮窗
  const handleClose = () => {
    setIsVisible(false)
    if (autoCloseTimer) {
      clearTimeout(autoCloseTimer)
      setAutoCloseTimer(null)
    }
  }

  // 显示提醒
  const showReminder = () => {
    setIsVisible(true)

    // // 30秒后自动关闭
    // const timer = setTimeout(() => {
    //   setIsVisible(false)
    //   setAutoCloseTimer(null)
    // }, 30000)

    // 3分钟后自动关闭
    const timer = setTimeout(() => {
      setIsVisible(false)
      setAutoCloseTimer(null)
    }, 300000)

    setAutoCloseTimer(timer)
  }

  useEffect(() => {
    getSettings()

    // 监听来自popup的测试消息
    const messageListener = (message, sender, sendResponse) => {
      console.log("Content script received message:", message)
      if (message.type === "TEST_HEALTH_REMINDER") {
        console.log("Showing health reminder...")
        showReminder()
        sendResponse({ success: true })
        return true // 保持消息通道开放
      }
    }

    chrome.runtime.onMessage.addListener(messageListener)

    return () => {
      chrome.runtime.onMessage.removeListener(messageListener)
    }
  }, [])

  useEffect(() => {
    if (!settings) return

    // 每秒检查一次是否需要显示提醒
    const interval = setInterval(() => {
      if (shouldShowReminder() && !isVisible) {
        showReminder()
      }
    }, 1000)

    return () => clearInterval(interval)
  }, [settings, isVisible])

  if (!isVisible) {
    return null
  }

  return (
    <ThemeAntd>
      <StyleProvider hashPriority="high">
        {contextHolder}
        <div
          style={{
            position: "fixed",
            bottom: "20%",
            right: "-320px",
            transform: "translateY(-50%)",
            zIndex: 10000,
            width: "300px",
            background:
              "linear-gradient(135deg, #fef7f0 0%, #fdf2f8 50%, #fce7f3 100%)",
            borderRadius: "16px 0 0 16px",
            padding: "24px",
            boxShadow: "-4px 0 20px rgba(251, 207, 232, 0.15)",
            border: "1px solid rgba(251, 207, 232, 0.2)",
            borderRight: "none",
            fontFamily:
              "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
            animation: "slideIn 0.5s ease-out forwards"
          }}>
          <style>
            {`
              @keyframes slideIn {
                from {
                  right: -320px;
                }
                to {
                  right: 0px;
                }
              }
            `}
          </style>

          <Button
            type="text"
            icon={<CloseOutlined />}
            onClick={handleClose}
            style={{
              position: "absolute",
              top: "12px",
              right: "12px",
              border: "none",
              background: "rgba(251, 207, 232, 0.1)",
              color: "#be185d",
              borderRadius: "50%",
              width: "32px",
              height: "32px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              transition: "all 0.2s ease"
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = "rgba(251, 207, 232, 0.2)"
              e.currentTarget.style.transform = "scale(1.1)"
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = "rgba(251, 207, 232, 0.1)"
              e.currentTarget.style.transform = "scale(1)"
            }}
          />

          <div
            style={{
              display: "flex",
              alignItems: "center",
              marginBottom: "16px"
            }}>
            <HeartOutlined
              style={{
                fontSize: "24px",
                color: "#be185d",
                marginRight: "12px"
              }}
            />
            <span
              style={{
                fontSize: "18px",
                fontWeight: "600",
                color: "#be185d"
              }}>
              健康提醒
            </span>
          </div>

          <div
            style={{
              color: "#be185d",
              fontSize: "15px",
              lineHeight: "1.6",
              marginBottom: "16px"
            }}>
            💧 该喝水了！记得补充水分
            <br />
            🚶‍♂️ 起来走走，活动一下身体
            <br />
            👀 让眼睛休息一下，看看远方
          </div>

          <div
            style={{
              color: "#be185d",
              fontSize: "12px",
              opacity: 0.7,
              textAlign: "center"
            }}>
            💡 此提醒将在3分钟后自动关闭
          </div>
        </div>
      </StyleProvider>
    </ThemeAntd>
  )
}

export default HealthReminderWindow
