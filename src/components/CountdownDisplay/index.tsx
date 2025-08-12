import { SettingOutlined } from "@ant-design/icons"
import { Button, Card, Divider, Space, Typography } from "antd"
import dayjs from "dayjs"
import duration from "dayjs/plugin/duration"
import { useContext, useEffect, useState } from "react"

import { SettingContext } from "~context/settingContext"

import "./index.less"

import OneWord from "~components/OneWord"

// 扩展dayjs插件
dayjs.extend(duration)

const { Title, Text } = Typography

interface CountdownDisplayProps {
  onOpenSettings: () => void
}

const CountdownDisplay: React.FC<CountdownDisplayProps> = ({
  onOpenSettings
}) => {
  const { settings } = useContext(SettingContext)
  const [currentTime, setCurrentTime] = useState(dayjs())

  // 实时更新时间
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(dayjs())
    }, 1000)

    return () => clearInterval(timer)
  }, [])

  // 获取星期几
  const getWeekDay = () => {
    const weekDays = [
      "星期日",
      "星期一",
      "星期二",
      "星期三",
      "星期四",
      "星期五",
      "星期六"
    ]
    return weekDays[currentTime.day()]
  }

  // 获取当天的下班时间
  const getTodayWorkEndTime = () => {
    const dayOfWeek = currentTime.day() === 0 ? 7 : currentTime.day() // 转换为1-7格式
    const customTime = settings.dailyWorkTimes[dayOfWeek.toString()]
    return customTime || settings.workEndTime
  }

  // 计算距离下班时间
  const getWorkEndCountdown = () => {
    const todayEndTime = getTodayWorkEndTime()
    const [hour, minute] = todayEndTime.split(":").map(Number)
    const workEndTime = currentTime.clone().hour(hour).minute(minute).second(0)

    // 如果已经过了下班时间，计算明天的下班时间
    let targetTime = workEndTime
    let isNextDay = false

    if (currentTime.isAfter(workEndTime)) {
      // 获取明天的下班时间
      const tomorrowDay =
        currentTime.add(1, "day").day() === 0
          ? 7
          : currentTime.add(1, "day").day()
      const tomorrowEndTime =
        settings.dailyWorkTimes[tomorrowDay.toString()] || settings.workEndTime
      const [tomorrowHour, tomorrowMinute] = tomorrowEndTime
        .split(":")
        .map(Number)
      targetTime = currentTime
        .clone()
        .add(1, "day")
        .hour(tomorrowHour)
        .minute(tomorrowMinute)
        .second(0)
      isNextDay = true
    }

    const diff = targetTime.diff(currentTime)

    if (diff <= 0) {
      return { hours: 0, minutes: 0, seconds: 0, isNextDay: false }
    }

    const duration = dayjs.duration(diff)
    return {
      hours: Math.floor(duration.asHours()),
      minutes: duration.minutes(),
      seconds: duration.seconds(),
      isNextDay
    }
  }

  // 计算距离发工资天数
  const getSalaryCountdown = () => {
    const today = currentTime.startOf("day")
    const currentMonth = today.month()
    const currentYear = today.year()

    // 本月发工资日期
    let salaryDate = dayjs()
      .year(currentYear)
      .month(currentMonth)
      .date(settings.salaryDay)
      .startOf("day")

    // 如果本月发工资日期已过，计算下月
    if (today.isAfter(salaryDate) || today.isSame(salaryDate)) {
      salaryDate = salaryDate.add(1, "month")
    }

    return salaryDate.diff(today, "day")
  }

  // 计算距离周末天数和工作日天数
  const getWeekendCountdown = () => {
    const today = currentTime.startOf("day")
    const currentDay = today.day() // 0=周日, 1=周一, ..., 6=周六

    if (settings.weekendType === "double") {
      // 双休：计算距离周六的天数
      const daysToSaturday = (6 - currentDay + 7) % 7
      const weekendDays = daysToSaturday === 0 ? 7 : daysToSaturday

      // 计算工作日天数（排除周六周日）
      let workDays = 0
      for (let i = 1; i <= weekendDays; i++) {
        const checkDay = (currentDay + i) % 7
        if (checkDay !== 0 && checkDay !== 6) {
          // 不是周日和周六
          workDays++
        }
      }

      return { weekendDays, workDays }
    } else {
      // 单休：计算距离指定休息日的天数
      const restDay = settings.singleRestDay
      const daysToRest = (restDay - currentDay + 7) % 7
      const weekendDays = daysToRest === 0 ? 7 : daysToRest

      // 计算工作日天数（排除指定休息日）
      let workDays = 0
      for (let i = 1; i <= weekendDays; i++) {
        const checkDay = (currentDay + i) % 7
        if (checkDay !== restDay) {
          workDays++
        }
      }

      return { weekendDays, workDays }
    }
  }

  const workEndCountdown = getWorkEndCountdown()
  const salaryDays = getSalaryCountdown()
  const weekendInfo = getWeekendCountdown()

  return (
    <div className="countdown-container">
      {/* 顶部时间显示 */}
      <div className="top-time-display">
        <div className="status-indicator"></div>
        <Text className="weekday-text">{getWeekDay()}</Text>
        <Text className="datetime-text">
          {currentTime.format("YYYY-MM-DD HH:mm:ss")}
        </Text>
      </div>

      {/* 标语 */}
      <div className="slogan">
        <Text className="slogan-text">
          <OneWord />
        </Text>
      </div>

      <div className="settings-btn">
        <Button
          type="text"
          icon={<SettingOutlined />}
          onClick={onOpenSettings}
          size="small"
        />
      </div>

      {/* 倒计时卡片 */}
      <div className="countdown-cards">
        {/* 距离下班 */}
        <div className="countdown-card">
          <div className="card-title">距离下班</div>
          {workEndCountdown ? (
            <div className="time-row">
              <span className="time-number">{workEndCountdown.hours}</span>
              <span className="time-unit">时</span>
              <span className="time-number">{workEndCountdown.minutes}</span>
              <span className="time-unit">分</span>
              <span className="time-number">{workEndCountdown.seconds}</span>
              <span className="time-unit">秒</span>
            </div>
          ) : (
            <div className="time-row">
              <span className="time-number">0</span>
              <span className="time-unit">时</span>
              <span className="time-number">0</span>
              <span className="time-unit">分</span>
            </div>
          )}
        </div>

        {/* 距离周末 */}
        <div className="countdown-card">
          <div className="card-title">距离周末</div>
          <div className="time-row">
            <span className="time-number">{weekendInfo.weekendDays}</span>
            <span className="time-unit">天</span>
            <span className="time-number">
              {workEndCountdown ? workEndCountdown.hours : 0}
            </span>
            <span className="time-unit">时</span>
            <span className="time-number">
              {workEndCountdown ? workEndCountdown.minutes : 0}
            </span>
            <span className="time-unit">分</span>
          </div>
        </div>

        {/* 距离发工资 */}
        <div className="countdown-card">
          <div className="card-title">距离发工资</div>
          <div className="time-row">
            <span className="time-number">{salaryDays}</span>
            <span className="time-unit">天</span>
          </div>
        </div>
      </div>
    </div>
  )
}

export default CountdownDisplay
