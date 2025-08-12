import {
  Button,
  Divider,
  Form,
  InputNumber,
  message,
  Modal,
  Select,
  Space,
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
        const timeStr =
          settings.dailyWorkTimes[i.toString()] || settings.workEndTime
        dailyTimes[`day${i}`] = dayjs(timeStr, "HH:mm")
      }

      form.setFieldsValue({
        workEndTime: dayjs(settings.workEndTime, "HH:mm"),
        salaryDay: settings.salaryDay,
        weekendType: settings.weekendType,
        singleRestDay: settings.singleRestDay,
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
        workEndTime: values.workEndTime.format("HH:mm"),
        dailyWorkTimes,
        salaryDay: values.salaryDay,
        weekendType: values.weekendType,
        singleRestDay: values.singleRestDay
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
          workEndTime: dayjs("18:00", "HH:mm"),
          salaryDay: 15,
          weekendType: "double",
          singleRestDay: 0
        }}>
        <Form.Item
          label="默认下班时间"
          name="workEndTime"
          rules={[{ required: true, message: "请选择默认下班时间" }]}>
          <TimePicker
            format="HH:mm"
            placeholder="选择默认下班时间"
            style={{ width: "100%" }}
          />
        </Form.Item>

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

        <Divider orientation="left">
          <Text type="secondary">每日自定义下班时间</Text>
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
                    style={{ marginBottom: 8 }}>
                    <TimePicker
                      format="HH:mm"
                      placeholder={`${label}下班时间（留空使用默认时间）`}
                      style={{ width: "100%" }}
                      allowClear
                    />
                  </Form.Item>
                ))}
              </Space>
            )
          }}
        </Form.Item>

        <Form.Item
          label="单休日（仅单休时有效）"
          name="singleRestDay"
          style={{
            display:
              form.getFieldValue("weekendType") === "single" ? "block" : "none"
          }}>
          <Select placeholder="请选择休息日">
            {weekDayOptions.map((option) => (
              <Select.Option key={option.value} value={option.value}>
                {option.label}
              </Select.Option>
            ))}
          </Select>
        </Form.Item>
      </Form>
    </Modal>
  )
}

export default SettingsModal
