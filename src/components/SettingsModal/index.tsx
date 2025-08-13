import {
  Button,
  Divider,
  Form,
  InputNumber,
  message,
  Modal,
  Select,
  Space,
  Switch,
  TimePicker,
  Typography
} from "antd"
import dayjs from "dayjs"
import { useContext, useEffect } from "react"

import { SettingContext } from "~context/settingContext"

const { Text } = Typography

interface SettingsModalProps {
  visible: boolean
  onClose: () => void
}

const SettingsModal: React.FC<SettingsModalProps> = ({ visible, onClose }) => {
  const [form] = Form.useForm()
  const { settings, saveSetting } = useContext(SettingContext)

  useEffect(() => {
    if (visible && settings) {
      const dailyTimes = {}
      for (let i = 1; i <= 7; i++) {
        const timeStr = settings.dailyWorkTimes[i.toString()]
        if (timeStr) {
          dailyTimes[`day${i}`] = dayjs(timeStr, "HH:mm")
        }
      }

      form.setFieldsValue({
        salaryDay: settings.salaryDay,
        weekendType: settings.weekendType,
        singleRestDay: settings.singleRestDay,
        healthReminderEnabled: settings.healthReminderEnabled,
        ...dailyTimes
      })
    }
  }, [visible, settings, form])

  const handleSave = async () => {
    try {
      const values = await form.validateFields()

      // 处理每日自定义下班时间
      const dailyWorkTimes = {}
      for (let i = 1; i <= 7; i++) {
        if (values[`day${i}`]) {
          dailyWorkTimes[i.toString()] = values[`day${i}`].format("HH:mm")
        }
      }

      const newSettings = {
        dailyWorkTimes,
        salaryDay: values.salaryDay,
        weekendType: values.weekendType,
        singleRestDay: values.singleRestDay,
        healthReminderEnabled: values.healthReminderEnabled
      }

      const success = await saveSetting(newSettings)
      if (success) {
        message.success("设置保存成功！")
        onClose()
      } else {
        message.error("设置保存失败！")
      }
    } catch (error) {
      console.error("保存设置时出错:", error)
    }
  }

  const weekDayOptions = [
    { label: "周日", value: 0 },
    { label: "周一", value: 1 },
    { label: "周二", value: 2 },
    { label: "周三", value: 3 },
    { label: "周四", value: 4 },
    { label: "周五", value: 5 },
    { label: "周六", value: 6 }
  ]

  return (
    <Modal
      title="摸鱼设置"
      open={visible}
      onCancel={onClose}
      footer={[
        <Button key="cancel" onClick={onClose}>
          取消
        </Button>,
        <Button key="save" type="primary" onClick={handleSave}>
          保存
        </Button>
      ]}
      width={500}>
      <Form
        form={form}
        layout="vertical"
        initialValues={{
          salaryDay: 10,
          weekendType: "single",
          singleRestDay: 0,
          day1: dayjs("21:00", "HH:mm"), // 周一
          day2: dayjs("21:00", "HH:mm"), // 周二
          day3: dayjs("21:00", "HH:mm"), // 周四
          day4: dayjs("21:00", "HH:mm"), // 周四
          day5: dayjs("21:00", "HH:mm"), // 周五
          day6: dayjs("21:00", "HH:mm") // 周四
        }}>
        <Form.Item
          label="休息制度"
          name="weekendType"
          rules={[{ required: true, message: "请选择休息制度" }]}>
          <Select placeholder="请选择休息制度">
            <Select.Option value="double">双休（周六周日）</Select.Option>
            <Select.Option value="single">单休</Select.Option>
          </Select>
        </Form.Item>

        <Form.Item
          label="发工资日期（每月几号）"
          name="salaryDay"
          rules={[{ required: true, message: "请输入发工资日期" }]}>
          <InputNumber
            min={1}
            max={31}
            placeholder="请输入日期"
            style={{ width: "100%" }}
          />
        </Form.Item>

        <Form.Item
          label="健康提醒"
          name="healthReminderEnabled"
          valuePropName="checked"
          extra="开启后将在工作时间每小时提醒您喝水和活动">
          <Switch />
        </Form.Item>

        <Button
          size="small"
          type="primary"
          onClick={async () => {
            try {
              // 发送消息到content script测试弹窗
              const tabs = await chrome.tabs.query({
                active: true,
                currentWindow: true
              })
              if (tabs[0]?.id) {
                await chrome.tabs.sendMessage(tabs[0].id, {
                  type: "TEST_HEALTH_REMINDER"
                })
                message.success("测试提醒已发送！")
              } else {
                message.error("无法找到当前标签页")
              }
            } catch (error) {
              console.error("发送测试消息失败:", error)
              message.error("发送测试消息失败，请确保在网页中打开扩展")
            }
          }}>
          测试提醒
        </Button>

        <Divider orientation="left">
          <Text type="secondary">每日下班时间设置</Text>
        </Divider>

        <Form.Item noStyle dependencies={["weekendType"]}>
          {({ getFieldValue }) => {
            const weekendType = getFieldValue("weekendType") || "double"
            const workDays =
              weekendType === "double"
                ? [
                    { day: 1, label: "周一" },
                    { day: 2, label: "周二" },
                    { day: 3, label: "周三" },
                    { day: 4, label: "周四" },
                    { day: 5, label: "周五" }
                  ]
                : [
                    { day: 1, label: "周一" },
                    { day: 2, label: "周二" },
                    { day: 3, label: "周三" },
                    { day: 4, label: "周四" },
                    { day: 5, label: "周五" },
                    { day: 6, label: "周六" }
                  ]

            return (
              <Space
                direction="vertical"
                style={{ width: "100%" }}
                size="small">
                {workDays.map(({ day, label }) => (
                  <Form.Item
                    key={day}
                    label={label}
                    name={`day${day}`}
                    rules={[
                      { required: true, message: `请设置${label}的下班时间` }
                    ]}
                    style={{ marginBottom: 8 }}>
                    <TimePicker
                      format="HH:mm"
                      placeholder={`请选择${label}下班时间`}
                      style={{ width: "100%" }}
                    />
                  </Form.Item>
                ))}
              </Space>
            )
          }}
        </Form.Item>
      </Form>
    </Modal>
  )
}

export default SettingsModal
