import { createContext, useEffect, useState } from "react"

// 设置类型定义
interface DailyWorkTime {
  [key: string]: string // 格式: "1": "18:00" (1=周一)
}

interface Settings {
  workEndTime: string // 默认下班时间
  dailyWorkTimes: DailyWorkTime // 每日自定义下班时间
  salaryDay: number
  weekendType: string
  singleRestDay: number
  healthReminderEnabled: boolean // 健康提醒开关
}

interface SettingContextType {
  settings: Settings
  saveSetting: (newSettings: Partial<Settings>) => Promise<boolean>
  getSetting: () => Promise<void>
}

export const SettingContext = createContext<SettingContextType>({
  settings: {
    workEndTime: "21:00",
    dailyWorkTimes: {},
    salaryDay: 10,
    weekendType: "single",
    singleRestDay: 0,
    healthReminderEnabled: true
  },
  saveSetting: async () => false,
  getSetting: async () => {}
})

// 默认设置
const defaultSettings = {
  workEndTime: "21:00", // 默认下班时间
  dailyWorkTimes: {}, // 每日自定义下班时间
  salaryDay: 10, // 发工资日期（每月15号）
  weekendType: "single", // 双休：double，单休：single
  singleRestDay: 0, // 单休时的休息日（0=周日，1=周一...6=周六）
  healthReminderEnabled: true // 健康提醒开关，默认开启
}

export const SettingProvider = ({ children }) => {
  const [settings, setSettings] = useState(defaultSettings)

  useEffect(() => {
    getSetting()
  }, [])

  // 获取设置信息
  const getSetting = async () => {
    try {
      const result = await chrome.storage.local.get(["fishingSettings"])
      if (result.fishingSettings) {
        setSettings({ ...defaultSettings, ...result.fishingSettings })
      }
    } catch (error) {
      console.error("获取设置失败:", error)
    }
  }

  // 保存设置信息
  const saveSetting = async (newSettings) => {
    try {
      const updatedSettings = { ...settings, ...newSettings }
      await chrome.storage.local.set({ fishingSettings: updatedSettings })
      setSettings(updatedSettings)
      return true
    } catch (error) {
      console.error("保存设置失败:", error)
      return false
    }
  }

  return (
    <SettingContext.Provider value={{ settings, saveSetting, getSetting }}>
      {children}
    </SettingContext.Provider>
  )
}
