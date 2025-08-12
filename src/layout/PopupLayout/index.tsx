import { App } from "antd"
import { useState } from "react"

import CountdownDisplay from "~components/CountdownDisplay"
import SettingsModal from "~components/SettingsModal"
import { ThemeAntd } from "~theme"

import "./index.less"

function PopupDetails() {
  const [settingsVisible, setSettingsVisible] = useState(false)

  const handleOpenSettings = () => {
    setSettingsVisible(true)
  }

  const handleCloseSettings = () => {
    setSettingsVisible(false)
  }

  return (
    <ThemeAntd>
      <App>
        <div className="container_wrapper">
          <CountdownDisplay onOpenSettings={handleOpenSettings} />
          <SettingsModal
            visible={settingsVisible}
            onClose={handleCloseSettings}
          />
        </div>
      </App>
    </ThemeAntd>
  )
}

export default PopupDetails
